// Idiomas del sitio. Para añadir uno: otra columna en TEXTOS y en las demás tablas.
const IDIOMAS = { es:'Español', en:'English', ja:'日本語' };
const COLUMNA = Object.keys(IDIOMAS);

let IDIOMA = 'es';
try { IDIOMA = localStorage.getItem('idioma') || navigator.language.slice(0, 2); } catch (e) {}
if (!COLUMNA.includes(IDIOMA)) IDIOMA = 'es';
document.documentElement.lang = IDIOMA;
const col = COLUMNA.indexOf(IDIOMA);

//              español, inglés, japonés
const TEXTOS = {
  marca: ['Antes de la función', 'Before the show', '上映の前に'],
  lema: ['Mira qué tienes que ver antes de tu película, serie o anime.', 'See what to watch before your movie, series or anime.', '映画・ドラマ・アニメの前に観ておくべき作品をチェック。'],
  pide: ['Pide tu lista', 'Request a list', 'リストをリクエスト'],
  crear: ['Crear lista', 'Create list', 'リストを作成'],
  buscar: ['Busca por nombre, #etiqueta o categoría', 'Search by name, #tag or category', '作品名・#タグ・カテゴリーで検索'],
  todo: ['Todo', 'All', 'すべて'],
  cuenta: ['{n} listas', '{n} lists', '{n}件のリスト'],
  cuentaUna: ['1 lista', '1 list', '1件のリスト'],
  sinResultados: ['No hay ninguna lista con esa búsqueda', 'No list matches that search', '該当するリストがありません'],
  pidela: ['Pídela y te la preparamos.', 'Request it and we will make it for you.', 'リクエストしていただければ作成します。'],
  pedidoTexto: ['Dinos qué quieres ver y te enviamos el enlace con lo que necesitas ver antes.', 'Tell us what you want to watch and we will send you the link with what to see first.', '観たい作品を教えてください。予習リストのリンクをお送りします。'],
  queVer: ['Película, serie o anime', 'Movie, series or anime', '映画・ドラマ・アニメ'],
  tuNombre: ['Tu nombre', 'Your name', 'お名前'],
  contacto: ['Tu WhatsApp o correo (para enviarte el enlace)', 'Your WhatsApp or email (to send you the link)', 'WhatsAppまたはメール（リンク送付用）'],
  cerrar: ['Cerrar', 'Close', '閉じる'],
  enviarPedido: ['Enviar pedido', 'Send request', 'リクエストを送る'],
  pedidoEnviado: ['¡Pedido enviado! Te mandaremos el enlace.', 'Request sent! We will send you the link.', 'リクエストを送信しました。リンクをお送りします。'],
  pedidoFallo: ['No se pudo enviar. Revisa tu conexión e inténtalo otra vez.', 'Could not send it. Check your connection and try again.', '送信できませんでした。接続を確認してもう一度お試しください。'],
  llevas: ['Llevas {v} de {m}.', '{v} of {m} watched.', '{m}本中{v}本視聴済み。'],
  quedan: ['Te quedan {t}.', '{t} left.', '残り{t}。'],
  abrir: ['Abrir', 'Open', '開く'],
  copiar: ['Copiar enlace', 'Copy link', 'リンクをコピー'],
  copiarLista: ['Copiar enlace de la lista', 'Copy list link', 'リストのリンクをコピー'],
  copiado: ['Enlace copiado.', 'Link copied.', 'リンクをコピーしました。'],
  copiadoLocal: ['Enlace copiado. Funcionará para otros cuando la página esté publicada.', 'Link copied. It will work for others once the site is published.', 'リンクをコピーしました。公開後に他の人も開けます。'],
  copiaTexto: ['Copia este texto:', 'Copy this text:', 'このテキストをコピーしてください：'],
  volver: ['Volver a las listas', 'Back to the lists', 'リスト一覧に戻る'],
  perfil: ['Tu nickname y avatar', 'Your nickname and avatar', 'ニックネームとアバター'],
  ejemploNick: ['Ej. Tío Carlos', 'E.g. Uncle Carlos', '例：たろう'],
  sinNick: ['Sin nickname', 'No nickname', '名無し'],
  enviar: ['Enviar avance por WhatsApp', 'Send progress by WhatsApp', 'WhatsAppで進捗を送る'],
  checklist: ['Checklist', 'Checklist', 'チェックリスト'],
  errores: ['La lista puede tener errores. Si ves uno, avísanos.', 'The list may contain mistakes. Let us know if you find one.', 'リストに誤りがあればお知らせください。'],
  noLista: ['No encontramos esta lista. Pide que te envíen el enlace otra vez.', 'We could not find this list. Ask for the link again.', 'リストが見つかりません。リンクをもう一度送ってもらってください。'],
  obligatorio: ['Obligatorio', 'Must watch', '必須'],
  recomendado: ['Recomendado', 'Recommended', 'おすすめ'],
  opcional: ['Opcional', 'Optional', '任意'],
  extra: ['No hace falta', 'Not needed', '予習不要'],
  resto: ['Resto de la franquicia (no hace falta para entenderla)', 'Rest of the franchise (not needed to follow it)', 'シリーズの他の作品（予習は不要）'],
  principal: ['Historia principal', 'Main story', '本編'],
  precuela: ['Precuelas', 'Prequels', '前日譚'],
  spinoff: ['Spin-offs', 'Spin-offs', 'スピンオフ'],
  secuela: ['Secuelas', 'Sequels', '続編'],
  conectada: ['Historias conectadas', 'Connected stories', '関連作品'],
  adaptacion: ['Otras versiones', 'Other versions', '別バージョン'],
  peliculas: ['Películas', 'Movies', '映画'],
  series: ['Series', 'Series', 'ドラマ'],
  anime: ['Anime', 'Anime', 'アニメ'],
  Película: ['Película', 'Movie', '映画'],
  Serie: ['Serie', 'Series', 'シリーズ'],
  nada: ['No necesitas ver nada antes. ¡Dale play!', 'Nothing to watch first. Press play!', '予習は不要です。さっそく再生！'],
  deObligatorios: ['{v} de {m} obligatorios.', '{v} of {m} must-watch titles.', '必須{m}本中{v}本。'],
  deTitulos: ['{v} de {m} títulos.', '{v} of {m} titles.', '{m}本中{v}本。'],
  listo: ['¡Listo para la función!', 'Ready for the show!', '準備完了！'],
  faltaUno: ['Te falta 1.', '1 to go.', 'あと1本。'],
  faltan: ['Te faltan {n}.', '{n} to go.', 'あと{n}本。'],
  tiempos: ['Visto: {v}. Queda: {q}.', 'Watched: {v}. Left: {q}.', '視聴済み：{v}　残り：{q}'],
  compartir: ['{nick} se prepara para ver {titulo}', '{nick} is getting ready to watch {titulo}', '{nick}さんは「{titulo}」の予習中'],
  alguien: ['Alguien', 'Someone', '友達'],
  proxima: ['Por estrenar', 'Not yet released', '公開前'],
  emision: ['En emisión: {a} de {n} capítulos', 'Airing: {a} of {n} episodes', '放送中：全{n}話中{a}話'],
  sigue: ['La serie sigue', 'Show continues', 'シリーズ継続中'],
  terminada: ['Serie terminada', 'Show ended', 'シリーズ終了'],
  enCines: ['En cines', 'In theaters', '劇場公開中'],
  estreno: ['Estreno en cines: {f}', 'In theaters {f}', '{f}劇場公開'],
  verEn: ['Ver en: {p}', 'Watch on: {p}', '配信：{p}'],
  sinPlataforma: ['Sin plataforma por suscripción en {pais}', 'No subscription platform in {pais}', '{pais}では見放題配信なし'],
  avisoPais: ['Las plataformas dependen del país y pueden cambiar. Datos de JustWatch.', 'Platforms depend on your country and may change. Data from JustWatch.', '配信サービスは国によって異なり、変更されることがあります。データ提供：JustWatch'],
  pais: ['País', 'Country', '国'],
  eliminar: ['Eliminar', 'Delete', '削除'],
  confirmaEliminar: ['¿Eliminar la lista "{titulo}" de este navegador?', 'Delete the list "{titulo}" from this browser?', 'このブラウザから「{titulo}」を削除しますか？'],
  subir: ['Volver arriba', 'Back to top', '一番上へ'],
  finalSi: ['¡Ya vi {titulo}!', 'I watched {titulo}!', '「{titulo}」を観ました！'],
  finalNo: ['Todavía no veo {titulo}', 'I have not watched {titulo} yet', '「{titulo}」はまだ観ていません'],
  vista: ['Ya la vi ✓', 'Watched ✓', '視聴済み ✓'],
  sinVer: ['Aún no la veo', 'Not watched yet', '未視聴'],
  verImagen: ['Ver mi tarjeta', 'See my card', 'マイカードを見る'],
  compartirImagen: ['Compartir', 'Share', '共有'],
  copiarImagen: ['Copiar imagen', 'Copy image', '画像をコピー'],
  descargarImagen: ['Descargar', 'Download', 'ダウンロード'],
  imagenCopiada: ['Imagen copiada. Pégala en tu chat.', 'Image copied. Paste it in your chat.', '画像をコピーしました。チャットに貼り付けてください。'],
  imagenNoCopiada: ['No se pudo copiar. Usa Descargar.', 'Could not copy. Use Download.', 'コピーできません。ダウンロードしてください。'],
  porOrden: ['Orden para ver', 'Watch order', '視聴順'],
  porBloques: ['Por bloques', 'By group', 'グループ別'],
  capitulos: ['Capítulos', 'Episodes', 'エピソード'],
  reportar: ['Reportar un error', 'Report a mistake', '間違いを報告'],
  reporteQue: ['¿Qué está mal o qué falta?', 'What is wrong or missing?', '間違いや不足している点'],
  reporteNombre: ['Tu nombre (opcional)', 'Your name (optional)', 'お名前（任意）'],
  enviarReporte: ['Enviar reporte', 'Send report', '送信'],
  reporteEnviado: ['Gracias. Lo revisaremos.', 'Thanks. We will check it.', 'ありがとうございます。確認します。'],
  anterior: ['Página anterior', 'Previous page', '前のページ'],
  siguiente: ['Página siguiente', 'Next page', '次のページ'],
  generos: ['Todos los géneros', 'All genres', 'すべてのジャンル'],
  temas: ['Subgénero o tema', 'Subgenre or theme', 'サブジャンル・テーマ'],
  todaFranquicia: ['Todo', 'Everything', 'すべて'],
  soloNecesario: ['Solo lo necesario', 'Only the essentials', '必須のみ'],
  capN: ['Capítulo {n}', 'Episode {n}', '第{n}話'],
  porConfirmar: ['Duración por confirmar', 'Running time to be confirmed', '上映時間未定'],
  duraSerie: ['{n} capítulos de ~{c} min, {t} en total', '{n} episodes of ~{c} min, {t} in total', '全{n}話（各約{c}分、合計{t}）'],
  deVistos: ['de {n} vistos', 'of {n} watched', '/ {n}話'],
  menos: ['Un capítulo menos', 'One episode less', '1話戻す'],
  mas: ['Un capítulo más', 'One more episode', '1話進める'],
  capsVistos: ['Capítulos vistos', 'Episodes watched', '視聴した話数'],
  porCapitulo: ['Calificación por capítulo (toca uno para marcar hasta ahí)', 'Rating per episode (tap one to mark up to it)', '各話の評価（タップするとそこまで視聴済み）'],
  nota: ['Calificación', 'Rating', '評価'],
  promedio: ['Promedio', 'Average', '平均'],
  min: ['{m} min', '{m} min', '{m}分'],
  horas: ['{h} h {m} min', '{h} h {m} min', '{h}時間{m}分']
};
const tr = (clave, datos = {}) => (TEXTOS[clave]?.[col] ?? clave).replace(/\{(\w+)\}/g, (_, k) => datos[k]);

// Filtros: los géneros salen como botones y los temas en una lista desplegable
const GENEROS_NOMBRE = {
  accion:['Acción','Action','アクション'],
  aventura:['Aventura','Adventure','冒険'],
  comedia:['Comedia','Comedy','コメディ'],
  drama:['Drama','Drama','ドラマ'],
  terror:['Terror','Horror','ホラー'],
  suspenso:['Suspenso','Thriller','スリラー'],
  misterio:['Misterio','Mystery','ミステリー'],
  crimen:['Crimen','Crime','犯罪'],
  romance:['Romance','Romance','恋愛'],
  fantasia:['Fantasía','Fantasy','ファンタジー'],
  cienciaficcion:['Ciencia ficción','Sci-fi','SF'],
  animacion:['Animación','Animation','アニメーション'],
  familia:['Familia','Family','ファミリー'],
  musical:['Música','Music','音楽'],
  guerra:['Guerra','War','戦争'],
  historia:['Historia','History','歴史'],
  western:['Western','Western','西部劇'],
  mecha:['Mecha','Mecha','メカ'],
  deportes:['Deportes','Sports','スポーツ'],
  slicelife:['Recuentos de la vida','Slice of life','日常'],
  sobrenatural:['Sobrenatural','Supernatural','超常'],
  psicologico:['Psicológico','Psychological','心理'],
  magicalgirl:['Chicas mágicas','Magical girl','魔法少女'],
  shonen:['Shonen','Shonen','少年'],
  seinen:['Seinen','Seinen','青年'],
  shojo:['Shojo','Shojo','少女'],
  josei:['Josei','Josei','女性'],
  kodomo:['Kodomo','Kids','子供向け'],
};
const TEMAS_NOMBRE = {
  isekai:['Isekai','Isekai','異世界'],
  superheroes:['Superhéroes','Superheroes','ヒーロー'],
  superpoderes:['Superpoderes','Super powers','超能力'],
  zombis:['Zombis','Zombies','ゾンビ'],
  vampiros:['Vampiros','Vampires','吸血鬼'],
  espias:['Espías','Spies','スパイ'],
  artesmarciales:['Artes marciales','Martial arts','格闘'],
  samurais:['Samuráis','Samurai','侍'],
  biografia:['Biografía','Biography','伝記'],
  hechosreales:['Hechos reales','True story','実話'],
  comediaromantica:['Comedia romántica','Romantic comedy','ラブコメ'],
  slasher:['Slasher','Slasher','スラッシャー'],
  tiempo:['Viajes en el tiempo','Time travel','タイムトラベル'],
  espacio:['Espacio','Space','宇宙'],
  magia:['Magia','Magic','魔法'],
  escolar:['Escolar','School','学園'],
  policial:['Policías y detectives','Police and detectives','刑事'],
  abogados:['Abogados','Legal','法廷'],
  medicos:['Médicos','Medical','医療'],
  sitcom:['Sitcom','Sitcom','シットコム'],
  mafia:['Mafia','Mafia','マフィア'],
  piratas:['Piratas','Pirates','海賊'],
  monstruos:['Monstruos','Monsters','怪物'],
  robots:['Robots','Robots','ロボット'],
  cyberpunk:['Cyberpunk','Cyberpunk','サイバーパンク'],
  apocalipsis:['Apocalipsis y distopía','Apocalypse and dystopia','終末'],
  supervivencia:['Supervivencia','Survival','サバイバル'],
  asesinos:['Asesinos seriales','Serial killers','連続殺人'],
  atracos:['Atracos','Heists','強盗'],
  navidad:['Navidad','Christmas','クリスマス'],
  harem:['Harem','Harem','ハーレム'],
  reencarnacion:['Reencarnación','Reincarnation','転生'],
};

// Notas cortas de cada título
const PORQUES = {
  'Adaptación aparte.':['Separate adaptation.','別の翻案作品。'], 'Animación.':['Animated.','アニメーション。'],
  'Antología animada.':['Animated anthology.','アニメのアンソロジー。'], 'Conecta ambas películas.':['Links both films.','2作の映画をつなぐ物語。'],
  'Continúa su historia.':['Continues their story.','物語の続き。'], 'Cortos animados.':['Animated shorts.','短編アニメ。'],
  'El comienzo de la historia.':['Where the story begins.','物語の始まり。'], 'La original.':['The original.','オリジナル版。'],
  'Ocurre después.':['Takes place later.','後の時代の物語。'], 'Ocurre un siglo antes.':['Takes place a century earlier.','100年前の物語。'],
  'Origen de la familia Dutton.':['Origins of the Dutton family.','ダットン家の起源。'], 'Otra generación de los Dutton.':['Another generation of Duttons.','ダットン家の別の世代。'],
  'Precuela centrada en Berlín.':['Prequel centred on Berlin.','ベルリンが主役の前日譚。'], 'Precuela con escenas posteriores.':['Prequel with later scenes.','後日談も含む前日譚。'],
  'Precuela lejana.':['Distant prequel.','遠い過去の前日譚。'], 'Precuela.':['Prequel.','前日譚。'], 'Presenta a Beth y Rip.':['Introduces Beth and Rip.','ベスとリップが登場。'],
  'Secuela.':['Sequel.','続編。'], 'Sigue a la temporada 1.':['Follows season 1.','シーズン1の続き。'], 'Spin-off.':['Spin-off.','スピンオフ。'],
  'Su final lleva a Dutton Ranch.':['Its ending leads into Dutton Ranch.','結末がダットン・ランチへ続く。'], 'Termina justo antes de la película.':['Ends right before the film.','映画の直前で終わる。']
};
const porqueDe = p => (col && PORQUES[p]?.[col - 1]) || p;

// Etiquetas que se traducen; los nombres propios se quedan igual
const ETIQUETAS = {
  accion:['action','アクション'], adolescentes:['teens','十代向け'], adultos:['adults','大人向け'], alemana:['german','ドイツ'], animacion:['animation','アニメーション'],
  arqueologia:['archaeology','考古学'], artesmarciales:['martialarts','格闘技'], asesinos:['assassins','暗殺者'], atracos:['heists','強盗'], autos:['cars','車'],
  aventura:['adventure','冒険'], aviones:['planes','飛行機'], cienciaficcion:['scifi','SF'], clasico:['classic','名作'], comedia:['comedy','コメディ'],
  coreana:['korean','韓国'], crimen:['crime','犯罪'], demonios:['demons','鬼'], desierto:['desert','砂漠'], dinosaurios:['dinosaurs','恐竜'],
  distopia:['dystopia','ディストピア'], dragones:['dragons','ドラゴン'], drama:['drama','ドラマ'], emociones:['emotions','感情'], 'españa':['spain','スペイン'],
  espias:['spies','スパイ'], familia:['family','家族'], fantasia:['fantasy','ファンタジー'], galaxia:['galaxy','銀河'], historia:['history','歴史'],
  infantil:['kids','子ども向け'], juguetes:['toys','おもちゃ'], magia:['magic','魔法'], maldiciones:['curses','呪い'], misterio:['mystery','ミステリー'],
  moda:['fashion','ファッション'], monstruos:['monsters','モンスター'], multiverso:['multiverse','マルチバース'], musical:['musical','ミュージカル'],
  ochentas:['eighties','80年代'], piratas:['pirates','海賊'], psicologico:['psychological','心理'], roma:['rome','ローマ'], satira:['satire','風刺'],
  selva:['jungle','ジャングル'], superheroes:['superheroes','ヒーロー'], supervivencia:['survival','サバイバル'], terror:['horror','ホラー'],
  thriller:['thriller','スリラー'], titanes:['titans','巨人'], viajeseneltiempo:['timetravel','タイムトラベル'], videojuegos:['videogames','ゲーム'], vikingos:['vikings','バイキング']
};
const etiquetaDe = e => (col && ETIQUETAS[e]?.[col - 1]) || e;

// Nombres de lista que TMDB no resuelve (franquicias o listas combinadas)
const LISTAS_TRADUCIDAS = {
  'la-casa-de-papel':['Money Heist and Berlin','ペーパー・ハウスとベルリン'], 'star-wars':['Star Wars','スター・ウォーズ'],
  'breaking-bad':['Breaking Bad and Better Call Saul','ブレイキング・バッドとベター・コール・ソウル'], 'john-wick':['John Wick','ジョン・ウィック'],
  'el-senor-de-los-anillos':['The Lord of the Rings and The Hobbit','ロード・オブ・ザ・リングとホビット'], 'alien':['Alien','エイリアン'],
  'harry-potter':['Harry Potter and Fantastic Beasts','ハリー・ポッターとファンタスティック・ビースト'], 'jurassic':['Jurassic Park and Jurassic World','ジュラシック・パークとジュラシック・ワールド'],
  'matrix':['The Matrix','マトリックス'], 'piratas-del-caribe':['Pirates of the Caribbean','パイレーツ・オブ・カリビアン'],
  'indiana-jones':['Indiana Jones','インディ・ジョーンズ'], 'volver-al-futuro':['Back to the Future','バック・トゥ・ザ・フューチャー'],
  'rapidos-y-furiosos':['Fast & Furious','ワイルド・スピード'], 'mi-villano-favorito':['Despicable Me and Minions','怪盗グルーとミニオンズ'],
  'mision-imposible':['Mission: Impossible','ミッション：インポッシブル'], 'juegos-del-hambre':['The Hunger Games','ハンガー・ゲーム'],
  'terminator-2':['Terminator','ターミネーター'], 'scream':['Scream','スクリーム'], 'el-conjuro':['The Conjuring','死霊館'], 'deadpool':['Deadpool','デッドプール'],
  'kung-fu-panda':['Kung Fu Panda','カンフー・パンダ'], 'naruto-boruto':['Naruto and Boruto','NARUTOとBORUTO'],
  'juego-de-tronos':['Game of Thrones','ゲーム・オブ・スローンズ'],
  'frieren':['Frieren, season 2','葬送のフリーレン 第2期'], 'demon-slayer-castillo-infinito':['Demon Slayer: Infinity Castle','鬼滅の刃 無限城編'],
  'chainsaw-man-reze':['Chainsaw Man: Reze Arc','チェンソーマン レゼ篇'], 'the-batman-2':['The Batman: Part II','THE BATMAN Part II'],
  'spider-verse':['Spider-Man: Beyond the Spider-Verse','スパイダーマン：ビヨンド・ザ・スパイダーバース'],
  'frozen-3':['Frozen 3','アナと雪の女王3'], 'moana':['Moana 2','モアナと伝説の海2'], 'evangelion':['Evangelion','エヴァンゲリオン']
};

// País: define las plataformas y los estrenos
const PAISES = ['PE','MX','AR','BO','CL','CO','EC','ES','US','JP'];
let PAIS = '';
try { PAIS = localStorage.getItem('pais') || (navigator.language.split('-')[1] || ''); } catch (e) {}
if (!PAISES.includes(PAIS)) PAIS = 'MX';
const nombrePais = c => { try { return new Intl.DisplayNames([IDIOMA], { type:'region' }).of(c); } catch (e) { return c; } };
const selectorPais = document.getElementById('pais');
if (selectorPais) {
  selectorPais.innerHTML = PAISES.map(c => `<option value="${c}">${nombrePais(c)}</option>`).join('');
  selectorPais.value = PAIS;
  selectorPais.setAttribute('aria-label', tr('pais'));
  selectorPais.onchange = () => { try { localStorage.setItem('pais', selectorPais.value); } catch (e) {} location.reload(); };
}

// Textos fijos de la página y selector de idioma
document.querySelectorAll('[data-t]').forEach(el => el.textContent = tr(el.dataset.t));
document.querySelectorAll('[data-t-campo]').forEach(el => { el.placeholder = tr(el.dataset.tCampo); el.setAttribute('aria-label', el.placeholder); });
const selector = document.getElementById('idioma');
if (selector) {
  selector.innerHTML = Object.entries(IDIOMAS).map(([id, n]) => `<option value="${id}">${n}</option>`).join('');
  selector.value = IDIOMA;
  selector.onchange = () => { try { localStorage.setItem('idioma', selector.value); } catch (e) {} location.reload(); };
}
