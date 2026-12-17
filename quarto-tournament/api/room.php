<?php
declare(strict_types=1);

const Q_PROPERTIES = [
    ['Цвет', ['Красный', 'Зелёный']],
    ['Высота', ['Высокая', 'Низкая']],
    ['Форма', ['Круглая', 'Квадратная']],
    ['Отверстие', ['С отверстием', 'Без отверстия']],
];
const Q_LINES = [
    [0,1,2,3], [4,5,6,7], [8,9,10,11], [12,13,14,15],
    [0,4,8,12], [1,5,9,13], [2,6,10,14], [3,7,11,15], [0,5,10,15], [3,6,9,12]
];
const Q_ACTIVE_MS = 43200000;
const Q_WAIT_MS = 1200000;

function q_now(): int { return (int)floor(microtime(true)*1000); }
function q_trim($value, int $limit): string {
    if (!is_string($value)) return '';
    return preg_match('/\A.{0,'.$limit.'}/su', trim($value), $m) ? $m[0] : '';
}
function q_match(string $a, string $b, int $now): array {
    return ['names' => [1 => $a === '' ? 'Игрок 1' : $a, 2 => $b === '' ? 'Игрок 2' : $b],
        'scores' => [1 => 0, 2 => 0], 'round' => 1, 'roundStartedAt' => $now, 'board' => array_fill(0,16,null),
        'turn' => ['phase'=>'gift','player'=>1]];
}
function q_round(array $m): array {
    $p=$m['turn']['player']; $r=$m['round'];
    return ['text'=>"Раунд $r. {$m['names'][$p]} выбирает первую фигуру.",'at'=>$m['roundStartedAt'],
        'event'=>['kind'=>'round','player'=>$p,'round'=>$r,'restarted'=>false]];
}
function q_piece(int $id): string {
    $values=[]; foreach(Q_PROPERTIES as $bit=>$property) $values[]=$property[1][($id>>$bit)&1];
    return implode(', ',$values);
}
function q_winner(array $b): ?array {
    foreach(Q_LINES as $cells){
        $pieces=array_map(static function($i) use ($b){return $b[$i];},$cells);
        if (in_array(null,$pieces,true)) continue;
        for($bit=0;$bit<4;$bit++){
            $v=($pieces[0]>>$bit)&1;
            foreach($pieces as $id) if ((($id>>$bit)&1)!==$v) continue 2;
            return ['cells'=>$cells,'property'=>Q_PROPERTIES[$bit][0],'value'=>Q_PROPERTIES[$bit][1][$v]];
        }
    }
    return null;
}
function q_apply(array $m, array $move, int $now): ?array {
    $phase=$m['turn']['phase']; $p=$m['turn']['player']; $name=$m['names'][$p];
    switch($move['type'] ?? null){
        case 'gift':
            $id=$move['piece'] ?? null;
            if($phase!=='gift'||!is_int($id)||$id<0||$id>15||in_array($id,$m['board'],true))return null;
            $m['turn']=['phase'=>'place','player'=>3-$p,'piece'=>$id];
            return [$m,[['text'=>"$name передал фигуру: ".q_piece($id),'at'=>$now,'event'=>['kind'=>'gift','player'=>$p,'piece'=>$id]]]];
        case 'place':
            $cell=$move['cell'] ?? null;
            if($phase!=='place'||!is_int($cell)||$cell<0||$cell>15||$m['board'][$cell]!==null)return null;
            $id=$m['turn']['piece']; $m['board'][$cell]=$id; $coord='ABCD'[intdiv($cell,4)].($cell%4+1);
            $entries=[['text'=>"$name ставит в $coord: ".q_piece($id),'at'=>$now,'event'=>['kind'=>'place','player'=>$p,'piece'=>$id,'cell'=>$cell]]];
            $line=q_winner($m['board']);
            if($line||!in_array(null,$m['board'],true)){
                $result=$line?['kind'=>'win','player'=>$p,'line'=>$line]:['kind'=>'draw'];
                if($line)$m['scores'][$p]++;
                $m['turn']=['phase'=>'finished','player'=>$p,'result'=>$result];
                $event=['kind'=>'result','duration'=>max(0,$now-$m['roundStartedAt'])];
                if($line)$event['winner']=$p;
                $entries[]=['text'=>$line?"🏆 Победа! $name":'Ничья!','at'=>$now,'event'=>$event];
            } else {$m['turn']=['phase'=>'gift','player'=>$p];}
            return [$m,$entries];
        case 'next':
            if($phase!=='finished')return null;
            $m['round']++; $m['roundStartedAt']=$now; $m['board']=array_fill(0,16,null);
            $m['turn']=['phase'=>'gift','player'=>$m['round']%2?1:2];
            return [$m,[q_round($m)]];
    }
    return null;
}
function q_snapshot(array $r): array {
    return ['match'=>$r['match'],'messages'=>$r['messages'],'revision'=>$r['revision']];
}
function q_respond(array &$rooms, array $d, int $now, string $ip): array {
    $action=$d['action']??null;
    if($action==='create'){
        $same=0; $client=hash('sha256',$ip);
        foreach($rooms as $key=>$r){
            if($now-$r['touched'] > ($r['match']===null?Q_WAIT_MS:Q_ACTIVE_MS)){unset($rooms[$key]);continue;}
            if($r['client']===$client)$same++;
        }
        if(count($rooms)>=128||$same>=8)return [429,['error'=>'Слишком много открытых комнат.']];
        do{$code=strtoupper(bin2hex(random_bytes(4)));}while(isset($rooms[$code]));
        $token=bin2hex(random_bytes(24));
        $rooms[$code]=['name'=>q_trim($d['name']??null,12),'tokens'=>[1=>hash('sha256',$token)],
            'match'=>null,'messages'=>[],'revision'=>0,'touched'=>$now,'client'=>$client];
        return [200,['code'=>$code,'player'=>1,'token'=>$token]];
    }
    $code=strtoupper(q_trim($d['code']??null,12));
    if(!preg_match('/^[A-F0-9]{8}$/D',$code)||!isset($rooms[$code])||
        $now-$rooms[$code]['touched'] > ($rooms[$code]['match']===null?Q_WAIT_MS:Q_ACTIVE_MS))
        return [404,['error'=>'Комната не найдена.']];
    $r=&$rooms[$code];
    if($action==='join'){
        if(isset($r['tokens'][2]))return [409,['error'=>'В комнате уже два игрока.']];
        $token=bin2hex(random_bytes(24)); $r['tokens'][2]=hash('sha256',$token);
        $r['touched']=$now; $r['match']=q_match($r['name'],q_trim($d['name']??null,12),$now);
        $r['messages']=[['text'=>'🎲 Турнир начался! '.$r['match']['names'][1].' vs '.$r['match']['names'][2],'at'=>$now],q_round($r['match'])];
        return [200,['code'=>$code,'player'=>2,'token'=>$token]];
    }
    $p=0; $token=$d['token']??null;
    if(is_string($token)&&preg_match('/^[a-f0-9]{48}$/D',$token)){
        $hash=hash('sha256',$token);
        foreach($r['tokens'] as $seat=>$secret)if(hash_equals($secret,$hash))$p=(int)$seat;
    }
    if($p===0)return [403,['error'=>'Нет доступа к комнате.']];
    if($action==='state'){
        if($r['match']!==null&&$now-$r['touched']>=60000)$r['touched']=$now;
        return [200,q_snapshot($r)];
    }
    if($r['match']===null)return [409,['error'=>'Ожидаем второго игрока.']];
    if($action==='chat'&&($text=q_trim($d['text']??null,100))!==''){
        $r['messages'][]=['author'=>$p,'text'=>$text]; $r['touched']=$now;
        $r['messages']=array_slice($r['messages'],-100);
        return [200,q_snapshot($r)];
    }
    $move=$d['move']??null;
    if($action!=='move'||!is_array($move))return [400,['error'=>'Некорректное действие.']];
    $type=$move['type']??null;
    if(($d['revision']??null)!==$r['revision']||($type!=='next'&&$p!==$r['match']['turn']['player']))
        return [409,['error'=>'Ход уже изменился.']];
    if($type==='restart')return [400,['error'=>'Сетевой раунд играется до результата.']];
    $result=q_apply($r['match'],$move,$now);
    if($result===null)return [400,['error'=>'Недопустимый ход.']];
    [$r['match'],$entries]=$result; $r['revision']++; $r['touched']=$now;
    $r['messages']=array_slice(array_merge($r['messages'],$entries),-100);
    return [200,q_snapshot($r)];
}
function q_store(array $data): array {
    $root=realpath($_SERVER['DOCUMENT_ROOT']??'');
    if($root===false)throw new RuntimeException('No document root');
    $dir=getenv('QUARTO_STATE_DIR')?:dirname($root,2).DIRECTORY_SEPARATOR.'quarto-rooms-v1';
    $parent=realpath(dirname($dir));
    if($parent===false)throw new RuntimeException('No storage parent');
    $safe=rtrim(str_replace('\\','/',$root),'/').'/';
    $parentPath=rtrim(str_replace('\\','/',$parent),'/').'/';
    if(strncasecmp($parentPath,$safe,strlen($safe))===0)throw new RuntimeException('Storage under web root');
    if(is_link($dir))throw new RuntimeException('Invalid storage');
    if(!is_dir($dir)&&!@mkdir($dir,0700)&&!is_dir($dir))throw new RuntimeException('Storage unavailable');
    $lock=fopen($dir.'/lock','c+b');
    if($lock===false)throw new RuntimeException('Lock unavailable');
    try{
        if(!flock($lock,LOCK_EX))throw new RuntimeException('Lock failed');
        $file=$dir.'/rooms.json';
        $before=is_file($file)?file_get_contents($file,false,null,0,2097153):'{}';
        if($before===false||strlen($before)>2097152)throw new RuntimeException('Invalid storage size');
        $rooms=json_decode($before,true,32,JSON_THROW_ON_ERROR);
        if(!is_array($rooms))throw new RuntimeException('Invalid storage');
        $original=$rooms;
        $response=q_respond($rooms,$data,q_now(),$_SERVER['REMOTE_ADDR']??'');
        if($rooms!==$original){
            $next=json_encode($rooms,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
            if(strlen($next)>2097152)return [503,['error'=>'Сервер перегружен.']];
            $tmp=$dir.'/rooms.new';
            if(file_put_contents($tmp,$next)!==strlen($next)||!rename($tmp,$file))throw new RuntimeException('Commit failed');
        }
        return $response;
    }finally {fclose($lock);}
}
function q_api(): array {
    if(($_SERVER['REQUEST_METHOD']??'')!=='POST')return [405,['error'=>'Используйте POST.']];
    $ct=strtolower(trim(explode(';',$_SERVER['CONTENT_TYPE']??'')[0]));
    if($ct!=='application/json')return [415,['error'=>'Отправьте JSON.']];
    if(isset($_SERVER['HTTP_ORIGIN'])){
        $host=$_SERVER['HTTP_HOST']??'';
        $scheme=($_SERVER['HTTPS']??'')!=='off'&&!empty($_SERVER['HTTPS'])?'https':'http';
        if(!preg_match('/^[a-z0-9.-]+(:[0-9]+)?$/iD',$host)||$_SERVER['HTTP_ORIGIN']!==$scheme.'://'.$host)
            return [403,['error'=>'Неверный источник запроса.']];
    }
    $raw=file_get_contents('php://input',false,null,0,4097);
    if($raw===false||strlen($raw)>4096)return [413,['error'=>'Слишком большой запрос.']];
    try{$data=json_decode($raw,true,16,JSON_THROW_ON_ERROR);}catch(JsonException $e){return [400,['error'=>'Некорректный запрос.']];}
    if(!is_array($data)||!is_string($data['action']??null))return [400,['error'=>'Некорректный запрос.']];
    return q_store($data);
}
if (realpath($_SERVER['SCRIPT_FILENAME']??'') === __FILE__) {
    ini_set('display_errors','0');
    umask(0077);
    try{[$status,$body]=q_api();}catch(Throwable $e){
        error_log('Quarto rooms: '.$e->getMessage()); $status=503; $body=['error'=>'Сервер комнат недоступен.'];
    }
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if($status===405)header('Allow: POST');
    echo json_encode($body,JSON_UNESCAPED_UNICODE|JSON_INVALID_UTF8_SUBSTITUTE);
}
