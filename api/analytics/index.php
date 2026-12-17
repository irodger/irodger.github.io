<?php
declare(strict_types=1);
function fail(int $status): void { http_response_code($status); exit; }
function exact(object $v, array $keys): bool { $p=array_keys(get_object_vars($v)); sort($p); sort($keys); return $p===$keys; }
function typed($x,string $spec):bool {
    switch($spec) {
        case '#': return is_int($x)&&$x>=0&&$x<=10000000;
        case '?': return is_bool($x);
        case '~': return is_bool($x)||$x===null;
        case '@': return is_int($x)&&$x>=0&&$x<5;
        case '^': return is_int($x)&&in_array($x,[0,1,2,4],true);
        default: return is_string($x)&&in_array($x,explode('|',$spec),true);
    }
}
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
if (($_SERVER['REQUEST_METHOD']??'')!=='POST') fail(405);
if (($_SERVER['HTTP_ORIGIN']??'')!=='https://irodger.ru') fail(403);
if (!preg_match('/^application\/json(?:;|$)/i',$_SERVER['CONTENT_TYPE']??'')) fail(415);
if ((int)($_SERVER['CONTENT_LENGTH']??0)>4096) fail(413);
$raw=file_get_contents('php://input',false,null,0,4097);
if ($raw===false||strlen($raw)>4096) fail(413);
$p=json_decode($raw,false,12);
if (!is_object($p)||($p->schema??null)!==1||!is_string($p->name??null)
    ||!is_string($p->visit??null)||!preg_match('/^[a-z0-9-]{16,40}$/D',$p->visit)
    ||!typed($p->sequence??null,'#')||$p->sequence<1) fail(400);
if (($p->product??null)==='portfolio') {
    if (!exact($p,['schema','product','visit','sequence','name','project'])
       ||!typed($p->name,'page_open|project_open|play_click')
       ||!typed($p->project,'home|backlog-defence|quarto-tournament|voiti-vaiti|designers-handbook|omni-pixel-agents|svg-id-randomizer|comic-nefors|rukles|shaft-shift|a8t0m4t')) fail(400);
} else {
    $items='dev|qa|analysis|design|intake|board|coffee|kanban|decor|route';
    $rules=[
        'game_open'=>['mode'=>'new|returning'],'campaign_start'=>[],'office_enter'=>[],'company_complete'=>[],'plan_open'=>[],
        'sprint_start'=>['team'=>'#','payroll'=>'#','backlog'=>'#','speed'=>'^'],
        'sprint_result'=>['ready'=>'#','held'=>'#','backlog'=>'#','opening'=>'#','shipped'=>'#','goals'=>'#','release'=>'?','quarterEnd'=>'?','kpi'=>'~','lost'=>'?'],
        'pm_report'=>['advice'=>'none|missing|stack|route|capacity|timing|backup|idle','role'=>'none|dev|qa|analysis|design'],
        'pm_action'=>['action'=>'hire|staff'],
        'team_change'=>['action'=>'hire|move|remove|promote|gear_buy|gear_move|gear_upgrade|decor_move|straighten|ai','item'=>$items,'phase'=>'planning|running'],
        'placement_blocked'=>['item'=>$items,'reason'=>'spacing|budget|invalid','phase'=>'planning|running'],
    ];
    if (!exact($p,['name','data','schema','build','visit','sequence','source','company','sprint','device'])
        ||!isset($rules[$p->name])||!is_object($p->data)||!exact($p->data,array_keys($rules[$p->name]))
        ||!is_string($p->build)||!preg_match('/^\d{1,4}\.\d{1,4}\.\d{1,4}$/D',$p->build)
        ||!typed($p->company,'@')||!is_int($p->sprint)||$p->sprint<1||$p->sprint>90071992547409
        ||!typed($p->device,'touch|pointer')||!typed($p->source,'portfolio|friends|telegram|community|dtf|gamedevru|habr|itch|direct')) fail(400);
    foreach($rules[$p->name] as $key=>$spec) if(!typed($p->data->{$key},$spec)) fail(400);
}
$root=realpath($_SERVER['DOCUMENT_ROOT']??'');
if (!$root||basename($root)!=='irodger.ru'||basename(dirname($root))!=='www') fail(503);
$dir=dirname($root,2).DIRECTORY_SEPARATOR.'site-analytics-v1';
umask(0077);
if (is_link($dir)||(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir))) fail(503);
$file=$dir.DIRECTORY_SEPARATOR.'events-'.gmdate('Y-m-d').'.ndjson';
if (is_link($file)||(!($fp=@fopen($file,'ab')))) fail(503);
if (!flock($fp,LOCK_EX)) { fclose($fp); fail(503); }
$p->host='irodger.ru'; $p->day=gmdate('Y-m-d');
$line=json_encode($p,JSON_THROW_ON_ERROR|JSON_UNESCAPED_SLASHES)."\n";
$size=fstat($fp)['size']??0;
$ok=$size+strlen($line)<=1048576 && fwrite($fp,$line)===strlen($line) && fflush($fp);
if ($ok && $size===0) {
  $cutoff=gmdate('Y-m-d',time()-30*86400);
  foreach(glob($dir.DIRECTORY_SEPARATOR.'events-*.ndjson')?:[] as $old)
    if(!is_link($old)&&preg_match('/^events-(\d{4}-\d{2}-\d{2})\.ndjson$/D',basename($old),$m)&&$m[1]<$cutoff) @unlink($old);
}
flock($fp,LOCK_UN);fclose($fp);fail($ok?204:503);