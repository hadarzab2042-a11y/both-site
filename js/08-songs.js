/* ---------- Wiz songs and their tempo: used by the record studio ---------- */
{
  const ALB = {
    rp:['Rolling Papers','2011','#c8f01e','#121311',''], onifc:['O.N.I.F.C.','2012','#121311','#c8f01e','c2'],
    mac:['Mac & Devin Go to High School','2011','#ECEDEA','#121311','c3'], bh:['Blacc Hollywood','2014','#2b2c29','#ECEDEA',''],
    f7:['Furious 7 Soundtrack','2015','#8e918a','#121311','c2'], kh:['Khalifa','2016','#121311','#ECEDEA','c3'],
    rp2:['Rolling Papers 2','2018','#dff27a','#121311','c2'], koj:['Kush & Orange Juice','2010','#55584f','#c8f01e',''],
    sg:['Single','2008','#d6d8d2','#121311','c3'], th:['Single','2020','#c8f01e','#2b2c29','c3']};
  const SONGS = [['Black and Yellow',164,'rp'],['See You Again',80,'f7'],['Young, Wild & Free',95,'mac'],['Work Hard, Play Hard',140,'onifc'],['We Dem Boyz',140,'bh'],['No Sleep',128,'rp'],['Roll Up',110,'rp'],['Taylor Gang',150,'rp'],['On My Level',160,'rp'],['Wake Up',120,'rp'],['The Thrill',128,'th'],['Medicated',145,'onifc'],['Remember You',98,'onifc'],['Promises',120,'bh'],['Hopeless Romantic',132,'rp2'],['Real Rich',150,'rp2'],['Say Yeah',128,'sg'],['Bake Sale',150,'kh'],['Mezmorized',140,'koj']];
  const cover = k => { const [t, y, bg, fg, c] = ALB[k]; return '<span class="cover ' + c + '" style="background:' + bg + ';color:' + fg + '" aria-hidden="true"><b>' + t + '</b><i>' + y + '</i></span>'; };
  const pace = b => { const m = Math.max(3.8, 12 - b * .04); const mm = Math.floor(m), ss = Math.round((m - mm) * 60); return mm + ':' + String(ss === 60 ? 0 : ss).padStart(2, '0'); };
  const zone = b => b < 115 ? 'WALK' : b < 135 ? 'EASY' : b < 155 ? 'STEADY' : b < 172 ? 'TEMPO' : 'RACE';
  function songsFor(b){
    return SONGS.map(([n, v, al]) => ({n, v, al, d: Math.min(Math.abs(v - b), Math.abs(v * 2 - b), Math.abs(v / 2 - b))}))
      .filter(x => x.d <= 9).sort((a, c) => a.d - c.d).slice(0, 8);
  }
  window.SOUND = {ALB, SONGS, pace, zone, cover, songsFor};
}
