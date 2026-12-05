/**
 * Native non-English translations for the 5 core commercial Pillar Pages
 * across es, fr, de, pt, ja, and zh-CN so localized URLs are 100% indexable.
 */

export const LOCALIZED_PILLAR_LOCALES = ['es', 'fr', 'de', 'pt', 'ja', 'zh-CN'];

export const PILLAR_UI_CHROME = {
  es: {
    home: 'Inicio',
    solutions: 'Soluciones',
    micro: '60 min de participante y 60 min de traducción gratis / mes · Sin tarjeta de crédito',
    faqKicker: 'PREGUNTAS FRECUENTES',
    faqHeading: 'Buenas preguntas. Respuestas claras.',
    ctaEyebrow: 'EMPIEZA EN SEGUNDOS',
    ctaHeading: 'Prueba Lalia gratis en 61 idiomas.',
    ctaBody:
      'Abre una sala de video con traducción en vivo, llama 1 a 1 o conecta Google Calendar y Microsoft Outlook para recibir resúmenes automáticos con IA.',
    ctaPrimary: 'Crear espacio gratis',
    ctaDemo: 'Abrir demo de voz en vivo ↗',
    ctaIos: 'App para iPhone / iPad ↗',
    audioLabel: 'Escuchar muestra de voz neuronal en español',
  },
  fr: {
    home: 'Accueil',
    solutions: 'Solutions',
    micro: '60 min participant et 60 min de traduction gratuits / mois · Sans carte bancaire',
    faqKicker: 'QUESTIONS FRÉQUENTES',
    faqHeading: 'Bonnes questions. Réponses claires.',
    ctaEyebrow: 'DÉMARREZ EN QUELQUES SECONDES',
    ctaHeading: 'Essayez Lalia gratuitement en 61 langues.',
    ctaBody:
      'Ouvrez un appel vidéo traduit en direct, appelez un contact en 1-à-1 ou connectez Google Agenda et Microsoft Outlook pour recevoir vos comptes rendus IA.',
    ctaPrimary: 'Créer un espace gratuit',
    ctaDemo: 'Ouvrir la démo vocale ↗',
    ctaIos: 'App iPhone / iPad ↗',
    audioLabel: 'Écouter un extrait vocal neuronal en français',
    audioSrc: '/assets/demo-voices/fr.mp3',
  },
  de: {
    home: 'Startseite',
    solutions: 'Lösungen',
    micro: '60 Teilnehmer-Minuten & 60 Übersetzungsminuten / Monat gratis · Keine Kreditkarte',
    faqKicker: 'HÄUFIGE FRAGEN',
    faqHeading: 'Gute Fragen. Klare Antworten.',
    ctaEyebrow: 'IN SEKUNDEN STARTEN',
    ctaHeading: 'Lalia kostenlos in 61 Sprachen testen.',
    ctaBody:
      'Starten Sie einen Video-Call mit Live-Sprachübersetzung, führen Sie 1:1-Anrufe oder verbinden Sie Google Kalender und Microsoft Outlook für automatische KI-Protokolle.',
    ctaPrimary: 'Kostenlosen Workspace erstellen',
    ctaDemo: 'Live-Sprachdemo öffnen ↗',
    ctaIos: 'iPhone / iPad App ↗',
    audioLabel: 'Neuronale deutsche Sprachprobe anhören',
    audioSrc: '/assets/demo-voices/de.mp3',
  },
  pt: {
    home: 'Início',
    solutions: 'Soluções',
    micro: '60 min de participante + 60 min de tradução grátis / mês · Sem cartão de crédito',
    faqKicker: 'PERGUNTAS FREQUENTES',
    faqHeading: 'Boas perguntas. Respostas claras.',
    ctaEyebrow: 'COMECE EM SEGUNDOS',
    ctaHeading: 'Experimente a Lalia grátis em 61 idiomas.',
    ctaBody:
      'Abra uma videochamada traduzida ao vivo, faça ligações diretas 1 a 1 ou conecte Google Agenda e Microsoft Outlook para resumos automáticos por IA.',
    ctaPrimary: 'Criar espaço gratuito',
    ctaDemo: 'Testar demo de voz ao vivo ↗',
    ctaIos: 'App para iPhone / iPad ↗',
    audioLabel: 'Ouvir amostra de voz neural em português',
    audioSrc: '/assets/demo-voices/pt.mp3',
  },
  ja: {
    home: 'ホーム',
    solutions: 'ソリューション',
    micro: '毎月 参加60分・翻訳60分まで無料 · クレジットカード不要',
    faqKicker: 'よくある質問',
    faqHeading: '疑問をすっきり解決。',
    ctaEyebrow: '数秒でスタート',
    ctaHeading: '61言語対応のLaliaを無料で試す。',
    ctaBody:
      'リアルタイム音声翻訳ビデオ通話、1対1通話、Google カレンダー / Microsoft Outlook 連携のAI議事録をひとつのワークスペースで。',
    ctaPrimary: '無料ワークスペースを作成',
    ctaDemo: 'ライブ音声デモを試す ↗',
    ctaIos: 'iPhone / iPad アプリ ↗',
    audioLabel: '日本語ニューラル音声サンプルを再生',
    audioSrc: '/assets/demo-voices/ja.mp3',
  },
  'zh-CN': {
    home: '首页',
    solutions: '解决方案',
    micro: '每月免费含 60 分钟参会时长与 60 分钟翻译时长 · 无需信用卡',
    faqKicker: '常见问题',
    faqHeading: '关键问题，清晰解答。',
    ctaEyebrow: '几秒钟即可开始',
    ctaHeading: '免费体验支持 61 种语言的 Lalia。',
    ctaBody:
      '开启实时语音翻译视频会议、发起 1 对 1 直拨通话，或连接 Google 日历与 Microsoft Outlook 自动生成 AI 会议纪要。',
    ctaPrimary: '免费创建工作区',
    ctaDemo: '打开实时语音演示 ↗',
    ctaIos: '获取 iOS 应用 ↗',
    audioLabel: '播放中文神经网络语音示例',
    audioSrc: '/assets/demo-voices/zh.mp3',
  },
};

export const PILLAR_I18N = {
  es: {
    'ai-meeting-notetaker': {
      eyebrow: 'ASISTENTE DE NOTAS IA · SINCRONIZACIÓN DE CALENDARIO',
      title: 'Asistente de notas IA para Zoom, Google Meet, Teams y Webex — Lalia',
      description:
        'Conecta Google Calendar o Microsoft Outlook para enviar el asistente IA de Lalia a reuniones de Zoom, Meet, Teams y Webex con transcripciones por hablante y resúmenes.',
      h1Lead: 'Un solo asistente IA para',
      h1Mint: 'Zoom, Meet, Teams y Webex.',
      lead: 'Mantén tus invitaciones externas en el calendario mientras capturas transcripciones identificadas por hablante, decisiones y tareas en un espacio central—con traducción posterior en 61 idiomas.',
      primaryCtaLabel: 'Conectar calendario gratis',
      secondaryCtaLabel: 'Probar demo en vivo',
      panelKicker: '3 FORMAS DE ENVIAR AL ASISTENTE LALIA',
      panelTurns: [
        { meta: '01 · GOOGLE CALENDAR Y OUTLOOK', main: 'Sincronización automática de reuniones', sub: 'Detecta enlaces de Zoom, Meet, Teams y Webex con control por evento.' },
        { meta: '02 · ENLACE AD-HOC', main: 'Pega cualquier URL de reunión al instante', sub: 'Envía Lalia a una llamada sin agendar en segundos desde tu espacio.' },
        { meta: '03 · CORREO DEDICADO', main: 'Invita la dirección de tu espacio de trabajo', sub: 'Añade Lalia a cualquier invitación de calendario desde el móvil o un socio externo.' },
      ],
      sections: [
        {
          kicker: 'FUNCIONA CON TUS HERRAMIENTAS',
          heading: 'Concéntrate en la llamada. Olvida el resumen manual.',
          intro: 'Tanto si organizas en Google Meet como si te unes al Teams o Zoom de un cliente, Lalia genera un registro ordenado sin obligar a nadie a cambiar de plataforma.',
          cards: [
            { title: 'OAuth de calendario con control por evento', body: 'Conecta Google Calendar o Microsoft Outlook una vez y activa o desactiva Lalia reunión por reunión.' },
            { title: 'Transcripciones por hablante y audio', body: 'Revisa quién dijo qué con marcas de tiempo y traduce la transcripción después de la llamada cuando el equipo trabaja en varios idiomas.' },
            { title: 'Resúmenes, decisiones y próximos pasos', body: 'Genera un resumen ejecutivo, registro de decisiones y tareas con responsables en un clic—listo para exportar a PDF, Markdown o enviar por correo.' },
          ],
        },
        {
          kicker: 'ELIGE EL FLUJO IDEAL',
          heading: 'Asistente IA externo vs. Salas Lalia con voz en vivo',
          intro: 'Tu espacio en Lalia reúne ambos modos para adaptar cada reunión a lo que necesitan los participantes.',
          table: {
            headers: ['Capacidad', 'Asistente IA Lalia (Zoom / Meet / Teams / Webex)', 'Sala Lalia en vivo (Navegador e iOS)'],
            rows: [
              ['Dónde ocurre la llamada', 'En tu enlace actual de Zoom, Meet, Teams o Webex', 'En una sala WebRTC de Lalia o llamada directa 1 a 1'],
              ['Traducción de voz en vivo', 'No inyecta audio en llamadas externas', 'Sí: voz frase a frase y subtítulos bilingües en 61 idiomas'],
              ['Transcripción y grabación por hablante', 'Sí, capturada automáticamente al unirse Lalia', 'Sí, con almacenamiento opcional de grabación y transcripción'],
              ['Resúmenes y tareas IA post-reunión', 'Sí: PDF, Markdown, texto y envío por correo en un clic', 'Sí: PDF, Markdown, texto y envío por correo en un clic'],
              ['Experiencia de invitados externos', 'Invitación habitual de Zoom / Meet / Teams', 'Enlace web sin descargas ni cuenta, o código QR'],
            ],
          },
        },
      ],
      faqs: [
        { q: '¿Qué plataformas de video admite el asistente de notas IA de Lalia?', a: 'Lalia se une a Zoom, Google Meet, Microsoft Teams y Webex mediante sincronización con Google Calendar o Microsoft Outlook, enlace directo o correo de invitación.' },
        { q: '¿El asistente habla en voz alta dentro de Zoom o Teams?', a: 'No. En llamadas externas de Zoom, Meet, Teams o Webex graba, transcribe con identificación de hablantes, traduce al finalizar y crea resúmenes IA. Para traducción de voz bidireccional en vivo, abre una sala de Lalia.' },
        { q: '¿Puedo probar el asistente en el plan gratuito?', a: 'Sí. El plan gratuito incluye 60 minutos de participante y 60 minutos de traducción al mes sin tarjeta de crédito.' },
      ],
    },
    'multilingual-video-calls': {
      eyebrow: 'TRADUCCIÓN DE VOZ EN VIVO · 61 IDIOMAS',
      title: 'Videollamadas multilingües con traducción de voz en vivo — Lalia',
      description:
        'Organiza videollamadas y llamadas 1 a 1 con traducción de voz en tiempo real en 61 idiomas. Comparte un enlace web sin descargas.',
      h1Lead: 'Videollamadas donde cada persona oye',
      h1Mint: 'su propio idioma.',
      lead: 'Deja de pausar cada dos frases para traducir por turnos. En Lalia cada participante elige su idioma y recibe subtítulos al instante más voz neuronal frase a frase.',
      primaryCtaLabel: 'Iniciar llamada traducida gratis',
      secondaryCtaLabel: 'Probar micrófono en el Demo Lab',
      panelKicker: 'ARQUITECTURA MULTICANAL EN TIEMPO REAL',
      panelTurns: [
        { meta: 'HABLANTE (INGLÉS · NUEVA YORK)', main: '“Let’s finalize the Q2 launch schedule before Friday.”', sub: 'Los subtítulos fluyen al instante mientras termina la cláusula.' },
        { meta: 'OYENTE A (ESPAÑOL · MÉXICO / MADRID)', main: '“Definamos el calendario de lanzamiento del segundo trimestre antes del viernes.”', sub: 'Audio en pista en español · Voz original atenuada suavemente.' },
        { meta: 'OYENTE B (JAPONÉS · TOKIO)', main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」', sub: 'Pista simultánea en japonés—sin esperar turnos.' },
      ],
      sections: [
        {
          kicker: 'PENSADO PARA CONVERSACIONES REALES',
          heading: 'Cero descargas para clientes. CallKit nativo en iPhone para tu equipo.',
          intro: 'Las reuniones internacionales fallan cuando un cliente externo se queda atascado instalando programas o creando cuentas.',
          cards: [
            { title: 'Enlaces de invitado y códigos QR al instante', body: 'Envía una URL o muestra un QR. Tu cliente abre Safari o Chrome en móvil o escritorio, elige su idioma entre 61 opciones y entra sin instalar nada.' },
            { title: 'Llamadas directas 1 a 1 con CallKit en iPhone', body: 'Guarda contactos frecuentes en tu espacio y llámalos directo como una llamada telefónica, con timbre nativo en iOS.' },
            { title: 'Salas grupales, pantalla compartida y modo intérprete', body: 'Comparte presentaciones o activa el modo Transmisión / Intérprete cuando un evento formal requiere moderación central.' },
          ],
        },
        {
          kicker: 'POR QUÉ IMPORTA LA TRADUCCIÓN POR FRASES',
          heading: 'Dos ritmos: subtítulos inmediatos para ver, frases completas para escuchar',
          intro: 'Traducir palabra por palabra pronuncia errores en voz alta. Lalia separa la vista previa en texto del audio hablado por cláusulas completas.',
          cards: [
            { title: 'Lectura visual inmediata', body: 'El reconocimiento de voz y los subtítulos preliminares aparecen en pantalla al hablar para seguir la idea sin demora.' },
            { title: 'Voz neuronal clara al completar cada frase', body: 'Al terminar una cláusula o pausa natural, Lalia sintetiza una traducción natural en la pista privada de cada oyente.' },
          ],
        },
      ],
      faqs: [
        { q: '¿Pueden participar tres o más idiomas distintos a la vez?', a: 'Sí. Cada participante elige su idioma al entrar y escucha su propia pista traducida en paralelo.' },
        { q: '¿Los invitados externos consumen licencia propia?', a: 'No. Los invitados no necesitan cuenta; el tiempo se contabiliza en el espacio de trabajo del anfitrión.' },
        { q: '¿Cuándo conviene usar un intérprete humano certificado?', a: 'Para procedimientos judiciales, diagnósticos médicos o trámites regulatorios donde se exige interpretación certificada, utiliza siempre un intérprete profesional.' },
      ],
    },
    'zoom-live-translation': {
      eyebrow: 'FLUJOS ZOOM · VOZ EN VIVO Y NOTAS IA',
      title: 'Traducción en vivo y notas multilingües para equipos de Zoom — Lalia',
      description: 'Combina el asistente de notas IA de Lalia en tus enlaces Zoom con salas web sin descargas cuando necesites traducción de voz bidireccional.',
      h1Lead: 'Reuniones multilingües y notas IA',
      h1Mint: 'pensadas para equipos Zoom.',
      lead: 'Envía al asistente Lalia a tus reuniones programadas en Zoom para obtener transcripciones y resúmenes, y abre una sala Lalia sin descargas cuando la llamada requiera traducción de voz hablada.',
      primaryCtaLabel: 'Empezar gratis con Zoom y Lalia',
      secondaryCtaLabel: 'Leer comparativa: subtítulos vs. voz',
      panelKicker: 'DOS MODOS PARA EQUIPOS ZOOM',
      panelTurns: [
        { meta: 'MODO 1 · MANTENER LA LLAMADA EN ZOOM', main: 'Asistente IA automático en enlaces Zoom', sub: 'Graba, separa hablantes, traduce al terminar y envía el resumen PDF por correo.' },
        { meta: 'MODO 2 · TRADUCCIÓN DE VOZ EN VIVO', main: 'Comparte una sala Lalia en el navegador', sub: 'Clientes se unen sin instalar nada y escuchan voz traducida en 61 idiomas.' },
      ],
      sections: [
        {
          kicker: 'SUPERAR LA FATIGA DE SUBTÍTULOS',
          heading: 'Por qué los equipos globales combinan Lalia con Zoom',
          intro: 'Leer subtítulos en un seminario pasivo funciona; en una negociación comercial o revisión técnica compartiendo pantalla, escuchar voz natural acelera acuerdos.',
          table: {
            headers: ['Escenario', 'Complementos solo de subtítulos', 'Con espacio Lalia'],
            rows: [
              ['Cliente habla español y tú inglés', 'Ambos leen líneas pequeñas mientras miran diapositivas', 'Cada persona oye voz traducida natural + subtítulos bilingües en una sala Lalia'],
              ['Requisitos para invitados', 'A menudo exige cliente de escritorio o cuenta', 'Enlace web instantáneo en móvil o computadora—sin descargas'],
              ['Llamadas habituales en Zoom', 'Requiere otra app separada para minutas', 'Asistente IA Lalia entra desde Google Calendar u Outlook y envía tareas'],
              ['Costo para empezar', 'Licencias adicionales por anfitrión', 'Plan gratuito con 60 min de participante + 60 min de traducción al mes'],
            ],
          },
        },
        {
          kicker: 'LISTO EN MENOS DE DOS MINUTOS',
          heading: 'Sin trámites de administrador en Zoom Marketplace',
          intro: 'No necesitas aprobaciones de TI para capturar minutas en un Zoom externo o realizar una llamada traducida con clientes.',
          cards: [
            { title: '1. Conecta Google Calendar u Outlook', body: 'Lalia detecta enlaces de Zoom automáticamente—o pega cualquier enlace al instante antes de entrar.' },
            { title: '2. Abre salas con voz cuando importe hablar fluido', body: 'Usa una sala Lalia en llamadas de descubrimiento, soporte o proveedores en distintos idiomas.' },
            { title: '3. Centraliza cada transcripción y resumen', body: 'Tanto tus Zoom grabados como tus salas Lalia quedan organizados con resumen, decisiones y tareas.' },
          ],
        },
      ],
      faqs: [
        { q: '¿El asistente Lalia puede entrar a reuniones Zoom creadas por clientes?', a: 'Sí. Pega el enlace o invita el correo de tu espacio; al ser admitido desde la sala de espera, graba y resume la sesión.' },
        { q: '¿Cómo obtengo traducción de voz hablada en tiempo real?', a: 'Crea la reunión en una sala de Lalia y comparte el enlace web de invitado para obtener voz traducida al instante en 61 idiomas.' },
        { q: '¿En qué formatos puedo exportar las minutas?', a: 'PDF, Markdown, texto plano o envío directo por correo desde Lalia.' },
      ],
    },
    'google-meet-translation': {
      eyebrow: 'GOOGLE WORKSPACE Y MEET · VOZ + CALENDARIO',
      title: 'Traducción para Google Meet y asistente de calendario IA — Lalia',
      description: 'Conecta Google Calendar para capturar transcripciones de Google Meet automáticamente u organiza videollamadas con voz traducida en 61 idiomas.',
      h1Lead: 'Traducción de voz y notas IA para',
      h1Mint: 'equipos en Google Calendar.',
      lead: 'Conecta Google Calendar en dos clics para enviar el asistente IA de Lalia a tus citas de Google Meet—y abre una sala Lalia cuando tus clientes necesiten traducción hablada en vivo.',
      primaryCtaLabel: 'Conectar Google Calendar gratis',
      secondaryCtaLabel: 'Probar demo en vivo',
      panelKicker: 'INTEGRADO CON GOOGLE WORKSPACE',
      panelTurns: [
        { meta: 'OAUTH GOOGLE CALENDAR', main: 'Detecta automáticamente enlaces de Google Meet', sub: 'Activa o pausa el asistente por evento directamente desde tu agenda.' },
        { meta: 'EXPERIENCIA EN NAVEGADOR', main: 'Igual de simple que abrir Meet en Chrome', sub: 'Los enlaces de invitado Lalia funcionan en Chrome o Safari con voz en 61 idiomas.' },
      ],
      sections: [
        {
          kicker: 'MÁS ALLÁ DE LOS SUBTÍTULOS',
          heading: 'Cuando los subtítulos no bastan en una sesión de trabajo',
          intro: 'Los equipos de Google Workspace valoran no instalar software. Lalia mantiene esa rapidez web agregando traducción neuronal de voz y notas multiplataforma.',
          cards: [
            { title: 'Escucha la traducción en voz alta', body: 'En vez de leer texto al compartir hojas de cálculo o diseños, cada persona escucha voz natural en su idioma.' },
            { title: '61 idiomas sin niveles empresariales cerrados', body: 'Comienza gratis con 60 minutos de participante y 60 minutos de traducción al mes sin tarjeta.' },
            { title: 'Cubre Meet, Zoom, Teams y Webex', body: 'Aunque internamente uses Meet, los clientes envían Zoom o Teams: una sola conexión en Lalia los cubre todos.' },
          ],
        },
      ],
      faqs: [
        { q: '¿Cómo funciona la sincronización con Google Calendar?', a: 'Inicia sesión en Lalia, ve a Notetaker y autoriza Google Calendar por OAuth para listar y capturar tus reuniones automáticamente.' },
        { q: '¿Los invitados necesitan cuenta de Google para entrar a Lalia?', a: 'No. Entran con un clic desde Chrome, Safari, Edge o Firefox sin cuenta ni descargas.' },
        { q: '¿Puedo desconectar mi calendario o borrar transcripciones?', a: 'Sí, en cualquier momento desde Configuración o Notetaker.' },
      ],
    },
    'microsoft-teams-translation': {
      eyebrow: 'MICROSOFT OUTLOOK Y TEAMS · FLUJOS MULTILINGÜES',
      title: 'Notas multilingües para Microsoft Teams y voz en vivo — Lalia',
      description: 'Sincroniza Microsoft Outlook para generar actas IA en llamadas de Teams y atiende clientes globales en salas navegador sin fricción de inquilinos.',
      h1Lead: 'Claridad multilingüe para',
      h1Mint: 'flujos en Outlook y Teams.',
      lead: 'Captura tus reuniones internas de Microsoft Teams desde Outlook y evita bloqueos de acceso de invitados externos usando salas navegador traducidas en Lalia.',
      primaryCtaLabel: 'Conectar Outlook o empezar gratis',
      secondaryCtaLabel: 'Probar demo en vivo',
      panelKicker: 'OUTLOOK + CLIENTES EXTERNOS',
      panelTurns: [
        { meta: 'SINCRONIZACIÓN MICROSOFT OUTLOOK', main: 'Captura automática en Teams y Webex', sub: 'Sincroniza eventos de Outlook y genera transcripciones por hablante y resumen IA.' },
        { meta: 'CERO BLOQUEOS DE INVITADOS', main: 'Evita fallos de acceso entre tenants externos', sub: 'Clientes internacionales entran al navegador en Lalia y hablan su idioma al instante.' },
      ],
      sections: [
        {
          kicker: 'EQUIPOS GLOBALES',
          heading: 'Graba Teams internamente. Atiende socios externos en cualquier idioma.',
          intro: 'Las empresas usan Outlook y Teams por dentro, pero proveedores y clientes externos sufren con inicios de sesión cruzados y barreras de idioma.',
          cards: [
            { title: 'OAuth nativo de Microsoft Outlook', body: 'Conecta Outlook para que el asistente IA de Lalia capture tus llamadas de Teams y entregue decisiones y tareas.' },
            { title: 'Salas web instantáneas para invitados externos', body: 'Para fábricas o clientes en otro idioma, comparte un enlace Lalia: entran con un clic y escuchan traducción hablada.' },
            { title: 'Informes compartibles en PDF y correo', body: 'Envía resúmenes ejecutivos y transcripciones bilingües por correo justo al colgar.' },
          ],
        },
      ],
      faqs: [
        { q: '¿Lalia se integra con calendarios de Microsoft Outlook?', a: 'Sí. Conecta Microsoft Outlook por OAuth para sincronizar reuniones de Teams, Zoom, Google Meet y Webex.' },
        { q: '¿Puedo enviar Lalia a una sola reunión de Teams sin conectar el calendario?', a: 'Sí, pegando la URL de Teams o invitando al correo dedicado de tu espacio.' },
        { q: '¿Cuántos idiomas soporta Lalia en llamadas externas?', a: '61 idiomas y dialectos regionales con reconocimiento, subtítulos bilingües y voz traducida.' },
      ],
    },
  },
  fr: {
    'ai-meeting-notetaker': {
      eyebrow: 'PRISE DE NOTES IA EXTERNE · SYNCHRO AGENDA',
      title: 'Assistant de prise de notes IA pour Zoom, Google Meet, Teams et Webex — Lalia',
      description: 'Connectez Google Agenda ou Microsoft Outlook pour envoyer Lalia dans vos appels Zoom, Meet, Teams et Webex et obtenir transcriptions par interlocuteur et résumés.',
      h1Lead: 'Un assistant IA unique pour',
      h1Mint: 'Zoom, Meet, Teams & Webex.',
      lead: 'Gardez vos invitations actuelles tout en centralisant transcriptions par locuteur, décisions et actions—avec traduction post-appel dans 61 langues.',
      primaryCtaLabel: 'Connecter mon agenda gratuitement',
      secondaryCtaLabel: 'Essayer la démo vocale',
      panelKicker: '3 FAÇONS D’ENVOYER LALIA NOTETAKER',
      panelTurns: [
        { meta: '01 · GOOGLE AGENDA & OUTLOOK', main: 'Synchronisation automatique des réunions', sub: 'Détecte les liens Zoom, Meet, Teams et Webex avec contrôle par événement.' },
        { meta: '02 · LIEN À LA DEMANDE', main: 'Collez n’importe quel lien de réunion', sub: 'Déployez Lalia dans un appel imprévu en quelques secondes.' },
        { meta: '03 · ADRESSE EMAIL DÉDIÉE', main: 'Invitez l’adresse notetaker de l’espace', sub: 'Ajoutez Lalia directement à toute invitation d’agenda.' },
      ],
      sections: [
        {
          kicker: 'INTÉGRATION SANS FRICTION',
          heading: 'Restez concentré sur l’échange. Oubliez le compte rendu manuel.',
          intro: 'Que vos réunions aient lieu sur Google Meet, Microsoft Teams ou le Zoom d’un partenaire, Lalia enregistre et structure l’essentiel.',
          cards: [
            { title: 'OAuth agenda avec choix par réunion', body: 'Connectez Google Agenda ou Outlook une fois et activez ou désactivez Lalia avant chaque appel.' },
            { title: 'Transcriptions diarisées et audio', body: 'Identifiez chaque intervenant et traduisez la transcription après l’appel pour les équipes internationales.' },
            { title: 'Synthèses, décisions et plans d’action', body: 'Générez un résumé structuré et exportez-le en PDF, Markdown, texte ou email en un clic.' },
          ],
        },
        {
          kicker: 'CHOISIR LE BON MODE',
          heading: 'Notetaker externe vs. Salles traduites Lalia',
          intro: 'Votre espace Lalia réunit la prise de notes sur plateformes tierces et les appels traduits à la voix en direct.',
          table: {
            headers: ['Fonctionnalité', 'Lalia AI Notetaker (Zoom / Meet / Teams / Webex)', 'Salle Lalia en direct (Navigateur & iOS)'],
            rows: [
              ['Lieu de la réunion', 'Votre lien Zoom, Meet, Teams ou Webex habituel', 'Salle WebRTC Lalia ou appel direct 1-à-1'],
              ['Traduction vocale en direct', 'Non injectée dans les appels externes', 'Oui : voix naturelle phrase par phrase + sous-titres en 61 langues'],
              ['Transcription par locuteur', 'Oui, capturée automatiquement', 'Oui, avec enregistrement et transcription bilingue optionnels'],
              ['Résumés & tâches IA', 'Oui : PDF, Markdown, texte & envoi email', 'Oui : PDF, Markdown, texte & envoi email'],
              ['Expérience invité externe', 'Invitation classique Zoom / Meet / Teams', 'Lien navigateur sans téléchargement ni compte, ou QR code'],
            ],
          },
        },
      ],
      faqs: [
        { q: 'Quelles plateformes l’assistant Lalia rejoint-il ?', a: 'Zoom, Google Meet, Microsoft Teams et Webex via Google Agenda, Microsoft Outlook, collage d’URL ou invitation par email.' },
        { q: 'Le notetaker parle-t-il à voix haute dans Zoom ou Teams ?', a: 'Non. Dans les appels externes, il enregistre, transcrit et résume. Pour une traduction vocale bidirectionnelle en direct, utilisez une salle Lalia.' },
        { q: 'Est-ce inclus dans l’offre gratuite ?', a: 'Oui, avec 60 minutes participant et 60 minutes de traduction par mois sans carte bancaire.' },
      ],
    },
    'multilingual-video-calls': {
      eyebrow: 'TRADUCTION VOCALE EN DIRECT · 61 LANGUES',
      title: 'Appels vidéo multilingues avec traduction vocale en direct — Lalia',
      description: 'Animez des appels vidéo et 1-à-1 traduits en temps réel dans 61 langues via un simple lien navigateur sans téléchargement.',
      h1Lead: 'Des appels vidéo où chacun entend',
      h1Mint: 'sa propre langue.',
      lead: 'Finies les pauses toutes les deux phrases. Sur Lalia, chaque participant choisit sa langue et suit les sous-titres instantanés pendant que la voix traduite arrive par phrases naturelles.',
      primaryCtaLabel: 'Lancer un appel traduit gratuit',
      secondaryCtaLabel: 'Tester votre micro dans le Lab',
      panelKicker: 'AUDIO MULTICANAL EN DIRECT',
      panelTurns: [
        { meta: 'ORATEUR (ANGLAIS · NEW YORK)', main: '“Let’s finalize the Q2 launch schedule before Friday.”', sub: 'Sous-titres diffusés en direct pendant la fin de phrase.' },
        { meta: 'AUDITEUR A (FRANÇAIS · PARIS / MONTRÉAL)', main: '« Finalisons le calendrier de lancement du deuxième trimestre avant vendredi. »', sub: 'Piste audio française dédiée · Voix d’origine atténuée.' },
        { meta: 'AUDITEUR B (JAPONAIS · TOKYO)', main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」', sub: 'Piste japonaise simultanée sans temps d’attente.' },
      ],
      sections: [
        {
          kicker: 'CONÇU POUR L’ÉCHANGE RÉEL',
          heading: 'Aucun téléchargement client. Alertes CallKit iPhone pour l’équipe.',
          intro: 'Les échanges internationaux ralentissent dès qu’un client doit installer une application ou créer un compte.',
          cards: [
            { title: 'Liens invités & QR codes instantanés', body: 'Vos clients ouvrent Safari ou Chrome sur ordinateur ou mobile, choisissent parmi 61 langues et rejoignent en un clic.' },
            { title: 'Appels directs 1-à-1 avec CallKit iPhone', body: 'Appelez vos contacts enregistrés directement comme un coup de téléphone, avec sonnerie native sur iOS.' },
            { title: 'Salles de groupe, partage d’écran & mode interprète', body: 'Partagez des supports en direct ou activez le mode Diffusion / Interprète pour vos grands rendez-vous.' },
          ],
        },
        {
          kicker: 'POURQUOI TRADUIRE PAR PHRASE',
          heading: 'Deux horloges : sous-titres pour les yeux, phrases complètes pour l’oreille',
          intro: 'Le streaming mot à mot crée des contresens dans les langues à verbe final. Lalia sépare l’affichage texte et la synthèse vocale.',
          cards: [
            { title: 'Retour visuel instantané', body: 'La reconnaissance vocale et la traduction provisoire s’affichent dès les premiers mots.' },
            { title: 'Voix neuronale fluide par clause complète', body: 'Dès la fin d’une phrase naturelle, Lalia prononce une traduction juste sur la piste audio privée de chaque auditeur.' },
          ],
        },
      ],
      faqs: [
        { q: 'Trois langues ou plus peuvent-elles coexister dans une même salle ?', a: 'Oui. Chaque participant sélectionne sa langue et reçoit sa propre piste vocale traduite simultanément.' },
        { q: 'Les invités externes doivent-ils payer ou créer un compte ?', a: 'Non, jamais. Les minutes sont décomptées uniquement sur l’espace de l’hôte.' },
        { q: 'Quand recourir à un interprète humain certifié ?', a: 'Pour les audiences judiciaires, diagnostics médicaux ou contextes réglementés exigeant une interprétation assermentée, faites toujours appel à un interprète qualifié.' },
      ],
    },
    'zoom-live-translation': {
      eyebrow: 'WORKFLOWS ZOOM · VOIX & NOTES IA',
      title: 'Traduction en direct et comptes rendus Zoom multilingues — Lalia',
      description: 'Associez l’assistant IA Lalia sur vos réunions Zoom à des salles navigateur sans téléchargement pour la traduction vocale bidirectionnelle.',
      h1Lead: 'Réunions multilingues & notes IA',
      h1Mint: 'pour les équipes Zoom.',
      lead: 'Laissez Lalia rejoindre vos appels Zoom quotidiens pour transcrire et résumer, puis ouvrez une salle Lalia sans installation dès qu’un échange exige la traduction vocale parlée.',
      primaryCtaLabel: 'Démarrer gratuitement avec Zoom',
      secondaryCtaLabel: 'Comparer sous-titres vs. voix',
      panelKicker: 'DEUX USAGES POUR ÉQUIPES ZOOM',
      panelTurns: [
        { meta: 'MODE 1 · RESTER SUR ZOOM', main: 'Prise de notes IA sur liens Zoom', sub: 'Enregistrement, diarisation, traduction post-appel et envoi du résumé PDF.' },
        { meta: 'MODE 2 · TRADUCTION VOCALE EN DIRECT', main: 'Lien navigateur Lalia instantané', sub: 'Vos clients entendent la traduction parlée dans 61 langues sans rien installer.' },
      ],
      sections: [
        {
          kicker: 'DÉPASSER LA FATIGUE DES SOUS-TITRES',
          heading: 'Pourquoi les équipes internationales associent Lalia et Zoom',
          intro: 'Les sous-titres conviennent aux webinaires passifs ; les démonstrations commerciales et revues techniques demandent une vraie fluidité vocale.',
          table: {
            headers: ['Situation', 'Sous-titres seuls', 'Avec un espace Lalia'],
            rows: [
              ['Client francophone, équipe anglophone', 'Chacun déchiffre de petits sous-titres sous le partage d’écran', 'Voix traduite naturelle + sous-titres bilingues dans une salle Lalia'],
              ['Contraintes invité', 'Installation client ou connexion requise', 'Lien web direct sur mobile ou PC—sans téléchargement'],
              ['Appels Zoom internes quotidiens', 'Outil de notes séparé nécessaire', 'Lalia Notetaker synchronisé via Google Agenda ou Outlook'],
              ['Coût d’essai', 'Extensions payantes par siège', 'Offre gratuite : 60 min participant + 60 min traduction / mois'],
            ],
          },
        },
        {
          kicker: 'EN PLACE EN 2 MINUTES',
          heading: 'Sans blocage d’administrateur IT',
          intro: 'Capturez vos appels Zoom externes et organisez vos rendez-vous bilingues immédiatement.',
          cards: [
            { title: '1. Synchronisez Google Agenda ou Outlook', body: 'Lalia repère automatiquement vos liens Zoom ou accepte tout lien collé manuellement.' },
            { title: '2. Ouvrez une salle vocale quand nécessaire', body: 'Utilisez une salle Lalia dès que les interlocuteurs pensent plus vite dans des langues différentes.' },
            { title: '3. Centralisez transcriptions et décisions', body: 'Tous vos résumés Zoom et salles Lalia restent classés au même endroit.' },
          ],
        },
      ],
      faqs: [
        { q: 'Lalia peut-il rejoindre un Zoom organisé par un client ?', a: 'Oui, en collant le lien ou en invitant l’email de votre espace.' },
        { q: 'Comment activer la traduction vocale en direct ?', a: 'Hébergez la session dans une salle Lalia et partagez le lien navigateur aux participants.' },
        { q: 'Quels formats d’export sont disponibles ?', a: 'PDF, Markdown, texte brut et envoi par email en un clic.' },
      ],
    },
    'google-meet-translation': {
      eyebrow: 'GOOGLE WORKSPACE & MEET · VOIX + AGENDA',
      title: 'Traduction Google Meet et prise de notes Agenda IA — Lalia',
      description: 'Connectez Google Agenda pour capturer vos réunions Meet et organisez des appels traduits à la voix dans 61 langues sans téléchargement.',
      h1Lead: 'Traduction vocale & notes IA pour',
      h1Mint: 'les équipes Google Agenda.',
      lead: 'Connectez Google Agenda en deux clics pour enregistrer et résumer vos Google Meet—et passez en salle Lalia quand la conversation exige une traduction vocale en direct.',
      primaryCtaLabel: 'Connecter Google Agenda gratuit',
      secondaryCtaLabel: 'Tester la démo vocale',
      panelKicker: 'CONÇU POUR GOOGLE WORKSPACE',
      panelTurns: [
        { meta: 'OAUTH GOOGLE AGENDA', main: 'Détection automatique des liens Meet', sub: 'Activez ou coupez le notetaker événement par événement.' },
        { meta: 'SIMPLICITÉ NAVIGATEUR', main: 'Même accès immédiat dans Chrome ou Safari', sub: 'Voix traduite phrase par phrase et sous-titres dans 61 langues.' },
      ],
      sections: [
        {
          kicker: 'AU-DELÀ DES SOUS-TITRES',
          heading: 'Quand les sous-titres ne suffisent plus pour travailler ensemble',
          intro: 'Les utilisateurs Google Workspace privilégient la rapidité du navigateur. Lalia conserve cette simplicité tout en ajoutant la voix traduite et les comptes rendus multiplateformes.',
          cards: [
            { title: 'Entendre la traduction à voix haute', body: 'Gardez les yeux sur le code, les tableaux ou les maquettes partagées pendant que Lalia traduit à l’oral.' },
            { title: '61 langues accessibles dès l’offre gratuite', body: '60 minutes participant et 60 minutes de traduction chaque mois sans carte bancaire.' },
            { title: 'Compatible Meet, Zoom, Teams et Webex', body: 'Un seul connecteur Google Agenda couvre aussi les liens clients sur Zoom ou Teams.' },
          ],
        },
      ],
      faqs: [
        { q: 'Comment fonctionne la connexion Google Agenda ?', a: 'Autorisez Google Agenda via OAuth dans l’onglet Notetaker pour voir et capturer vos réunions à venir.' },
        { q: 'Les invités ont-ils besoin d’un compte Google ?', a: 'Non, tout navigateur moderne suffit sur ordinateur comme sur smartphone.' },
        { q: 'Puis-je déconnecter mon agenda ou supprimer des données ?', a: 'Oui, à tout moment depuis les paramètres de votre espace.' },
      ],
    },
    'microsoft-teams-translation': {
      eyebrow: 'MICROSOFT OUTLOOK & TEAMS · MULTILINGUE',
      title: 'Notes multilingues Microsoft Teams & traduction vocale — Lalia',
      description: 'Synchronisez Microsoft Outlook pour résumer vos appels Teams et accueillez vos clients étrangers dans des salles Lalia sans blocage de tenant.',
      h1Lead: 'Clarté multilingue pour',
      h1Mint: 'vos flux Outlook & Teams.',
      lead: 'Capturez automatiquement vos réunions Teams via Outlook et évitez les frictions d’accès invité externe grâce aux liens navigateur traduits de Lalia.',
      primaryCtaLabel: 'Connecter Outlook ou démarrer',
      secondaryCtaLabel: 'Essayer la démo en direct',
      panelKicker: 'OUTLOOK + PARTENAIRES EXTERNES',
      panelTurns: [
        { meta: 'SYNCHRO MICROSOFT OUTLOOK', main: 'Capture automatique Teams & Webex', sub: 'Transcriptions par intervenant, décisions et tâches après chaque appel.' },
        { meta: 'ZÉRO FRICTION EXTERNE', main: 'Contournez les blocages multi-tenants', sub: 'Vos fournisseurs et clients rejoignent Lalia dans leur navigateur dans leur langue.' },
      ],
      sections: [
        {
          kicker: 'ÉQUIPES INTERNATIONALES',
          heading: 'Enregistrez Teams en interne. Échangez sans barrière à l’externe.',
          intro: 'Si votre entreprise vit sur Outlook et Teams, les partenaires externes peinent souvent entre authentification invité et barrière linguistique.',
          cards: [
            { title: 'OAuth natif Microsoft Outlook', body: 'Lalia rejoint vos appels Teams planifiés et génère automatiquement synthèses et actions.' },
            { title: 'Salles web sans inscription pour clients', body: 'Partagez un lien Lalia pour des échanges vocaux fluides dans 61 langues.' },
            { title: 'Rapports PDF et emails partagés', body: 'Diffusez décisions et transcriptions bilingues dès la fin de l’appel.' },
          ],
        },
      ],
      faqs: [
        { q: 'Lalia se connecte-t-il à Microsoft Outlook ?', a: 'Oui, via OAuth sécurisé pour synchroniser vos réunions Teams, Zoom, Meet et Webex.' },
        { q: 'Puis-je envoyer Lalia ponctuellement sur un lien Teams ?', a: 'Oui, en collant directement le lien ou en invitant l’email notetaker de l’espace.' },
        { q: 'Combien de langues sont prises en charge ?', a: '61 langues et variantes régionales pour la reconnaissance, les sous-titres et la voix traduite.' },
      ],
    },
  },
  de: {
    'ai-meeting-notetaker': {
      eyebrow: 'EXTERNER KI-NOTETAKER · KALENDER-SYNC',
      title: 'KI Meeting Notetaker für Zoom, Google Meet, Teams & Webex — Lalia',
      description: 'Verbinden Sie Google Kalender oder Microsoft Outlook, damit Lalia Zoom-, Meet-, Teams- und Webex-Calls automatisch mitschreibt, Sprecher zuordnet und zusammenfasst.',
      h1Lead: 'Ein KI-Notetaker für',
      h1Mint: 'Zoom, Meet, Teams & Webex.',
      lead: 'Behalten Sie Ihre gewohnten Kalendereinladungen und bündeln Sie Sprecher-Transkripte, Entscheidungen und Aufgaben zentral—mit Übersetzung nach dem Call in 61 Sprachen.',
      primaryCtaLabel: 'Kalender kostenlos verbinden',
      secondaryCtaLabel: 'Live-Sprachdemo testen',
      panelKicker: '3 WEGE FÜR DEN LALIA NOTETAKER',
      panelTurns: [
        { meta: '01 · GOOGLE KALENDER & OUTLOOK', main: 'Automatischer Sync geplanter Termine', sub: 'Erkennt Zoom-, Meet-, Teams- und Webex-Links mit Schalter pro Termin.' },
        { meta: '02 · AD-HOC MEETING-LINK', main: 'Beliebige Meeting-URL sofort einfügen', sub: 'Lalia innerhalb von Sekunden in einen spontanen Call schicken.' },
        { meta: '03 · EIGENE KALENDER-ADRESSE', main: 'Workspace-Notetaker direkt einladen', sub: 'Lalia wie einen Gast zu jeder Kalendereinladung hinzufügen.' },
      ],
      sections: [
        {
          kicker: 'PASST IN IHREN STACK',
          heading: 'Im Gespräch bleiben. Protokolle automatisieren.',
          intro: 'Egal ob Sie Google Meet nutzen oder einem Teams- oder Zoom-Call eines Kunden beitreten—Lalia dokumentiert alles strukturiert ohne Plattformwechsel.',
          cards: [
            { title: 'Kalender-OAuth mit Einzelkontrolle', body: 'Google Kalender oder Microsoft Outlook einmal verbinden und jeden Termin bei Bedarf an- oder abwählen.' },
            { title: 'Sprecher-Transkripte & Audio', body: 'Wer hat was gesagt inklusive Zeitstempeln—plus nachträgliche Übersetzung für internationale Teams.' },
            { title: 'Zusammenfassung, Beschlüsse & To-dos', body: 'Auf Knopfdruck als PDF, Markdown, Text oder E-Mail-Recap mit allen Teilnehmern teilen.' },
          ],
        },
        {
          kicker: 'DEN PASSENDEN WORKFLOW WÄHLEN',
          heading: 'Externer KI-Notetaker vs. Lalia Live-Räume',
          intro: 'Ein Lalia-Workspace vereint automatische Protokolle in Dritt-Tools und echte Live-Sprachübersetzung.',
          table: {
            headers: ['Funktion', 'Lalia KI-Notetaker (Zoom / Meet / Teams / Webex)', 'Lalia Live-Raum (Browser & iOS)'],
            rows: [
              ['Wo das Meeting läuft', 'In Ihrem Zoom-, Meet-, Teams- oder Webex-Link', 'Im Lalia WebRTC-Raum oder 1:1-Direktanruf'],
              ['Live-Sprachübersetzung während des Calls', 'Keine Audio-Einspeisung in externe Calls', 'Ja — Satz-für-Satz-Sprachausgabe & Untertitel in 61 Sprachen'],
              ['Sprecher-Transkript & Aufnahme', 'Ja — automatisch nach Beitritt', 'Ja — optionale Cloud-Aufnahme & zweisprachiges Transkript'],
              ['KI-Recap & Aufgaben nach dem Call', 'Ja — PDF, Markdown, Text & E-Mail-Versand', 'Ja — PDF, Markdown, Text & E-Mail-Versand'],
              ['Gast-Zugang für Externe', 'Normale Zoom- / Meet- / Teams-Einladung', 'Browser-Link ohne Download & ohne Konto oder QR-Code'],
            ],
          },
        },
      ],
      faqs: [
        { q: 'Welche Plattformen unterstützt der Lalia KI-Notetaker?', a: 'Zoom, Google Meet, Microsoft Teams und Webex über Google-Kalender-, Outlook-Sync, Link-Eingabe oder E-Mail-Einladung.' },
        { q: 'Spricht der Notetaker laut in einen Zoom- oder Teams-Call?', a: 'Nein. In externen Meetings nimmt er auf, erstellt Sprecher-Transkripte und Zusammenfassungen. Für Live-Sprachübersetzung nutzen Sie einen Lalia-Raum.' },
        { q: 'Ist der Notetaker im kostenlosen Plan enthalten?', a: 'Ja—60 Teilnehmerminuten und 60 Übersetzungsminuten pro Monat ohne Kreditkarte.' },
      ],
    },
    'multilingual-video-calls': {
      eyebrow: 'LIVE-SPRACHÜBERSETZUNG · 61 SPRACHEN',
      title: 'Mehrsprachige Video-Calls mit Live-Sprachübersetzung — Lalia',
      description: 'Führen Sie Video-Calls und 1:1-Gespräche mit Echtzeit-Sprachübersetzung in 61 Sprachen—direkt im Browser ohne Download für Gäste.',
      h1Lead: 'Video-Calls, in denen jeder',
      h1Mint: 'seine eigene Sprache hört.',
      lead: 'Schluss mit Pausen nach jedem zweiten Satz. In Lalia wählt jeder Teilnehmer seine Sprache, liest Live-Untertitel sofort und hört natürliche Satz-für-Satz-Übersetzung.',
      primaryCtaLabel: 'Kostenlosen Call starten',
      secondaryCtaLabel: 'Mikrofon im Demo-Lab testen',
      panelKicker: 'MEHRKANAL-LIVE-AUDIO',
      panelTurns: [
        { meta: 'SPRECHER (ENGLISCH · NEW YORK)', main: '“Let’s finalize the Q2 launch schedule before Friday.”', sub: 'Untertitel erscheinen sofort, während der Satz endet.' },
        { meta: 'ZUHÖRER A (DEUTSCH · BERLIN / ZÜRICH)', main: '„Lassen Sie uns den Zeitplan für den Launch im zweiten Quartal bis Freitag festlegen.“', sub: 'Eigene deutsche Audiospur · Originalstimme sanft abgesenkt.' },
        { meta: 'ZUHÖRER B (JAPANISCH · TOKIO)', main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」', sub: 'Parallele japanische Spur ohne Wartezeit.' },
      ],
      sections: [
        {
          kicker: 'FÜR ECHTE GESPRÄCHE GEBAUT',
          heading: 'Keine Downloads für Kunden. Natives iPhone-CallKit für Ihr Team.',
          intro: 'Internationale Gespräche stocken sofort, wenn externe Partner zuerst Desktop-Software installieren oder Konten anlegen müssen.',
          cards: [
            { title: 'Browser-Gastlinks & QR-Codes', body: 'Link teilen oder QR scannen: Gäste öffnen Safari oder Chrome auf Desktop oder Smartphone und wählen ihre Sprache aus 61 Optionen.' },
            { title: '1:1-Direktanrufe mit Apple CallKit', body: 'Rufen Sie feste Kontakte wie beim Telefonat direkt an—inklusive nativem Klingelbildschirm auf dem iPhone.' },
            { title: 'Gruppenräume, Screen-Sharing & Dolmetscher-Modus', body: 'Präsentationen teilen oder für Town-Halls auf Broadcast-/Dolmetscher-Moderation umschalten.' },
          ],
        },
        {
          kicker: 'WARUM SATZ-LEVEL-ÜBERSETZUNG ENTSCHEIDEND IST',
          heading: 'Zwei Takte: Live-Untertitel für das Auge, vollständige Sätze für das Ohr',
          intro: 'Wort-für-Wort-Sprachausgabe verhaspelt sich bei deutscher Nebensatzstellung mit Verb am Satzende. Lalia trennt Textvorschau und Sprachausgabe sauber.',
          cards: [
            { title: 'Sofortiges visuelles Feedback', body: 'Erkennung und vorläufige Untertitel laufen während des Sprechens live mit.' },
            { title: 'Klare neuronale Sprache pro Teilsatz', body: 'Sobald ein vollständiger Gedanke abgeschlossen ist, spricht Lalia eine idiomatische Übersetzung auf der jeweiligen Audiospur.' },
          ],
        },
      ],
      faqs: [
        { q: 'Können drei oder mehr Sprachen gleichzeitig teilnehmen?', a: 'Ja. Jeder Teilnehmer erhält seine eigene übersetzte Audiospur in Echtzeit.' },
        { q: 'Brauchen externe Gäste ein Lalia-Konto?', a: 'Nein. Gäste treten per Browser-Link ohne Konto bei.' },
        { q: 'Wann ist ein menschlicher Dolmetscher erforderlich?', a: 'Bei Gerichtsverhandlungen, medizinischen Diagnosen oder regulierten Verfahren mit Zertifizierungspflicht ist stets ein qualifizierter Dolmetscher hinzuzuziehen.' },
      ],
    },
    'zoom-live-translation': {
      eyebrow: 'ZOOM WORKFLOWS · LIVE-SPRACHE & KI-NOTIZEN',
      title: 'Zoom Live-Übersetzung & mehrsprachige KI-Notizen — Lalia',
      description: 'Kombinieren Sie den Lalia KI-Notetaker in Zoom-Meetings mit Browser-Räumen für echte Live-Sprachübersetzung in 61 Sprachen.',
      h1Lead: 'Mehrsprachige Calls & KI-Notizen',
      h1Mint: 'für Zoom-Teams.',
      lead: 'Schicken Sie Lalia Notetaker automatisch in geplante Zoom-Termine und wechseln Sie in einen Lalia-Raum ohne Downloads, sobald echte gesprochene Übersetzung gebraucht wird.',
      primaryCtaLabel: 'Kostenlos mit Zoom & Lalia starten',
      secondaryCtaLabel: 'Untertitel vs. Live-Stimme lesen',
      panelKicker: 'ZWEI WEGE FÜR ZOOM-TEAMS',
      panelTurns: [
        { meta: 'MODUS 1 · IN ZOOM BLEIBEN', main: 'Auto-Join per Lalia KI-Notetaker', sub: 'Audioaufnahme, Sprecher-Transkript, Post-Call-Übersetzung & PDF-Recap.' },
        { meta: 'MODUS 2 · LIVE-SPRACHÜBERSETZUNG', main: 'Lalia Browser-Raum-Link teilen', sub: 'Kunden treten ohne Download bei und hören Übersetzung in 61 Sprachen.' },
      ],
      sections: [
        {
          kicker: 'SCHLUSS MIT UNTERTITEL-STRESS',
          heading: 'Warum globale Teams Lalia neben Zoom nutzen',
          intro: 'Untertitel reichen für passive Webinare; in Verhandlungen und technischen Reviews braucht man freie Augen für Folien und echte Sprache.',
          table: {
            headers: ['Szenario', 'Reine Untertitel-Add-ons', 'Mit Lalia Workspace'],
            rows: [
              ['Kunde spricht Spanisch/Deutsch, Sie Englisch', 'Beide lesen kleine Zeilen während Screen-Sharing', 'Natürliche Sprachausgabe + zweisprachige Untertitel im Lalia-Raum'],
              ['Anforderung für Gäste', 'Oft App-Installation nötig', 'Sofortiger Browser-Link auf Desktop & Mobilgerät'],
              ['Tägliche interne Zoom-Calls', 'Separates Notiz-Tool erforderlich', 'Lalia Notetaker synchronisiert über Google Kalender oder Outlook'],
              ['Einstiegspreis', 'Kostenpflichtige Host-Add-ons', 'Gratis-Plan mit 60 Teilnehmer- & 60 Übersetzungsminuten/Monat'],
            ],
          },
        },
        {
          kicker: 'IN 2 MINUTEN BEREIT',
          heading: 'Ohne IT-Admin-Freigabe im Zoom Marketplace',
          intro: 'Erfassen Sie externe Zoom-Calls und moderieren Sie internationale Termine sofort.',
          cards: [
            { title: '1. Google Kalender oder Outlook verbinden', body: 'Lalia erkennt Zoom-URLs automatisch—oder Sie fügen einen Link spontan direkt ein.' },
            { title: '2. Übersetzte Räume bei Bedarf öffnen', body: 'Für Verkaufsgespräche und Lieferanten-Calls in mehreren Sprachen ideal.' },
            { title: '3. Alle Transkripte an einem Ort', body: 'Zoom-Protokolle und Lalia-Calls landen gemeinsam mit Beschlüssen und To-dos in Ihrer Bibliothek.' },
          ],
        },
      ],
      faqs: [
        { q: 'Kann Lalia auch fremd-gehosteten Zoom-Calls beitreten?', a: 'Ja. Link einfügen oder Workspace-Adresse einladen—sobald der Host zulässt, läuft das Protokoll.' },
        { q: 'Wie bekomme ich gesprochene Live-Übersetzung?', a: 'Starten Sie das Gespräch in einem Lalia-Raum und senden Sie den Browser-Gastlink.' },
        { q: 'Welche Exportformate gibt es?', a: 'PDF, Markdown, Text oder 1-Klick-E-Mail an alle Teilnehmer.' },
      ],
    },
    'google-meet-translation': {
      eyebrow: 'GOOGLE WORKSPACE & MEET · SPRACHE + KALENDER',
      title: 'Google Meet Übersetzung & Kalender KI-Notetaker — Lalia',
      description: 'Google Kalender verknüpfen für automatische Meet-Transkripte—oder direkt im Browser 61-sprachige Video-Calls mit Sprachausgabe führen.',
      h1Lead: 'Sprachübersetzung & KI-Notizen für',
      h1Mint: 'Google-Kalender-Teams.',
      lead: 'Verbinden Sie Google Kalender mit zwei Klicks für automatische Google-Meet-Protokolle und nutzen Sie Lalia-Räume für Live-Sprachübersetzung im Browser.',
      primaryCtaLabel: 'Google Kalender gratis verbinden',
      secondaryCtaLabel: 'Live-Demo testen',
      panelKicker: 'FÜR GOOGLE WORKSPACE OPTIMIERT',
      panelTurns: [
        { meta: 'GOOGLE KALENDER OAUTH', main: 'Erkennt geplante Google-Meet-Links automatisch', sub: 'Aufnahme pro Termin flexibel ein- oder ausschalten.' },
        { meta: 'BROWSER-FIRST', main: 'Genauso schnell wie Meet selbst', sub: 'Gäste öffnen Lalia direkt in Chrome oder Safari—mit Übersetzung in 61 Sprachen.' },
      ],
      sections: [
        {
          kicker: 'MEHR ALS UNTERTITEL',
          heading: 'Wenn reine Untertitel in Arbeitssitzungen nicht reichen',
          intro: 'Google-Teams schätzen Meetings ohne Client-Installation. Lalia erhält diese Geschwindigkeit und ergänzt gesprochene Übersetzung plus Plattform-übergreifende Notizen.',
          cards: [
            { title: 'Übersetzung einfach hören', body: 'Konzentrieren Sie sich auf Code, Tabellen oder Designs, statt Untertitelzeilen hinterherzulesen.' },
            { title: '61 Sprachen ohne Enterprise-Zwang', body: 'Kostenlos starten mit je 60 Minuten pro Monat ohne Kreditkarte.' },
            { title: 'Deckt Meet, Zoom, Teams & Webex ab', body: 'Ein einziger Google-Kalender-Sync erfasst auch Kunden-Einladungen auf Zoom oder Teams.' },
          ],
        },
      ],
      faqs: [
        { q: 'Wie funktioniert der Google-Kalender-Sync?', a: 'Unter Notetaker per OAuth anmelden; kommende Termine erscheinen sofort zur automatischen Erfassung.' },
        { q: 'Brauchen Gäste ein Google-Konto?', a: 'Nein. Jeder moderne Browser genügt ohne Registrierung.' },
        { q: 'Kann ich den Kalender jederzeit trennen?', a: 'Ja—in den Einstellungen lassen sich Verbindung sowie Aufnahmen jederzeit entfernen.' },
      ],
    },
    'microsoft-teams-translation': {
      eyebrow: 'MICROSOFT OUTLOOK & TEAMS · MEHRSPRACHIG',
      title: 'Microsoft Teams Notizen & Live-Sprachübersetzung — Lalia',
      description: 'Outlook verknüpfen für KI-Protokolle aus Teams-Meetings und externe Partner über Lalia Browser-Links ohne Tenant-Hürden in 61 Sprachen einbinden.',
      h1Lead: 'Mehrsprachige Klarheit für',
      h1Mint: 'Outlook- & Teams-Workflows.',
      lead: 'Erfassen Sie interne Microsoft-Teams-Termine automatisch per Outlook-Sync und umgehen Sie Gast-Login-Probleme externer Kunden mit direkten Lalia Browser-Räumen.',
      primaryCtaLabel: 'Outlook verbinden oder gratis starten',
      secondaryCtaLabel: 'Live-Sprachdemo testen',
      panelKicker: 'OUTLOOK + EXTERNE PARTNER',
      panelTurns: [
        { meta: 'MICROSOFT OUTLOOK SYNC', main: 'Automatische Teams- & Webex-Protokolle', sub: 'Sprecher-Transkripte, Beschlüsse und To-dos aus jedem Outlook-Termin.' },
        { meta: 'OHNE GAST-TENANT-FRIKTION', main: 'Keine blockierten Fremd-Logins', sub: 'Internationale Kunden sprechen im Browser sofort in ihrer Muttersprache.' },
      ],
      sections: [
        {
          kicker: 'FÜR GRENZÜBERSCHREITENDE TEAMS',
          heading: 'Teams intern erfassen. Externe Partner in jeder Sprache abholen.',
          intro: 'Während Unternehmen intern auf Outlook und Teams setzen, scheitern Lieferanten und Kunden oft an Gastkonten und Sprachbarrieren.',
          cards: [
            { title: 'Natives Microsoft Outlook OAuth', body: 'Verknüpfen Sie Microsoft 365 / Outlook, damit Lalia geplante Teams-Calls dokumentiert.' },
            { title: 'Sofortige Browser-Räume für Externe', body: 'Ein Klick im Browser genügt für Live-Sprachübersetzung in 61 Sprachen.' },
            { title: 'PDF- & E-Mail-Berichte', body: 'Verteilen Sie Zusammenfassungen und zweisprachige Transkripte direkt nach Gesprächsende.' },
          ],
        },
      ],
      faqs: [
        { q: 'Integriert sich Lalia mit Microsoft Outlook?', a: 'Ja, über Outlook OAuth für Teams, Zoom, Meet und Webex.' },
        { q: 'Funktioniert ein einzelner Teams-Call ohne Kalender-Sync?', a: 'Ja—Link einfach im Dialog einfügen oder Ihre Workspace-Adresse einladen.' },
        { q: 'Wie viele Sprachen unterstützt Lalia?', a: '61 Sprachen und regionale Varianten für Erkennung, Untertitel und Sprachausgabe.' },
      ],
    },
  },
  pt: {
    'ai-meeting-notetaker': {
      eyebrow: 'NOTETAKER DE IA EXTERNO · AGENDA',
      title: 'Anotador de Reuniões IA para Zoom, Google Meet, Teams e Webex — Lalia',
      description: 'Conecte o Google Agenda ou Microsoft Outlook para enviar a IA da Lalia a reuniões do Zoom, Meet, Teams e Webex com transcrições por locutor e resumos.',
      h1Lead: 'Um único anotador IA para',
      h1Mint: 'Zoom, Meet, Teams e Webex.',
      lead: 'Mantenha seus convites atuais no calendário enquanto centraliza transcrições por falante, decisões e tarefas—com tradução pós-reunião em 61 idiomas.',
      primaryCtaLabel: 'Conectar agenda grátis',
      secondaryCtaLabel: 'Testar demo de voz',
      panelKicker: '3 FORMAS DE ENVIAR O LALIA NOTETAKER',
      panelTurns: [
        { meta: '01 · GOOGLE AGENDA & OUTLOOK', main: 'Sincronização automática de chamadas', sub: 'Detecta links do Zoom, Meet, Teams e Webex com controle por evento.' },
        { meta: '02 · LINK AVULSO NA HORA', main: 'Cole qualquer URL de reunião', sub: 'Envie a Lalia para uma chamada não agendada em segundos.' },
        { meta: '03 · E-MAIL DEDICADO', main: 'Convide o endereço do seu espaço', sub: 'Adicione a Lalia a qualquer convite pelo celular ou por parceiros.' },
      ],
      sections: [
        {
          kicker: 'ENCAIXA NO SEU FLUXO',
          heading: 'Foque na conversa. Deixe a ata com a IA.',
          intro: 'Seja no Google Meet, no Teams de um cliente ou no Zoom de um fornecedor, a Lalia organiza o registro completo sem obrigar ninguém a trocar de app.',
          cards: [
            { title: 'OAuth de agenda com controle por reunião', body: 'Conecte Google Agenda ou Outlook uma vez e ative ou desative chamadas individuais em um clique.' },
            { title: 'Transcrições por falante e áudio', body: 'Veja quem disse o quê com horários exatos e traduza o texto após a call quando houver times internacionais.' },
            { title: 'Resumos, decisões e planos de ação', body: 'Gere resumo executivo e tarefas com responsáveis—pronto para PDF, Markdown ou envio por e-mail.' },
          ],
        },
        {
          kicker: 'ESCOLHA O FLUXO CERTO',
          heading: 'Notetaker Externo vs. Salas Traduzidas Lalia',
          intro: 'Um único espaço reúne captura em plataformas externas e tradução de voz ao vivo.',
          table: {
            headers: ['Recurso', 'Lalia AI Notetaker (Zoom / Meet / Teams / Webex)', 'Sala Lalia ao Vivo (Navegador & iOS)'],
            rows: [
              ['Onde acontece a chamada', 'No seu link atual de Zoom, Meet, Teams ou Webex', 'Em sala WebRTC da Lalia ou ligação direta 1 a 1'],
              ['Tradução de voz em tempo real', 'Não injeta áudio em chamadas externas', 'Sim — voz natural por frase e legendas em 61 idiomas'],
              ['Transcrição e gravação por falante', 'Sim — automática ao entrar na reunião', 'Sim — gravação em nuvem e transcrição bilíngue opcionais'],
              ['Resumos e tarefas pós-call', 'Sim — PDF, Markdown, texto e e-mail em 1 clique', 'Sim — PDF, Markdown, texto e e-mail em 1 clique'],
              ['Experiência para convidados', 'Convite normal de Zoom / Meet / Teams', 'Link no navegador sem baixar app nem criar conta, ou QR Code'],
            ],
          },
        },
      ],
      faqs: [
        { q: 'Quais plataformas o anotador da Lalia suporta?', a: 'Zoom, Google Meet, Microsoft Teams e Webex via Google Agenda, Outlook, link direto ou convite por e-mail.' },
        { q: 'O anotador fala em voz alta dentro de chamadas Zoom ou Teams?', a: 'Não. Em plataformas externas ele grava, transcreve por locutor e resume. Para tradução falada ao vivo, abra uma sala Lalia.' },
        { q: 'Está disponível no plano gratuito?', a: 'Sim—com 60 minutos de participante e 60 minutos de tradução por mês sem cartão de crédito.' },
      ],
    },
    'multilingual-video-calls': {
      eyebrow: 'TRADUÇÃO DE VOZ AO VIVO · 61 IDIOMAS',
      title: 'Videochamadas multilíngues com tradução de voz ao vivo — Lalia',
      description: 'Realize videochamadas e ligações 1 a 1 com tradução de voz em tempo real em 61 idiomas. Convidados entram pelo navegador sem instalar nada.',
      h1Lead: 'Videochamadas onde todos ouvem',
      h1Mint: 'o próprio idioma.',
      lead: 'Pare de interromper a cada duas frases para traduzir. Na Lalia, cada participante escolhe seu idioma—vendo legendas instantâneas e ouvindo voz neural por frase completa.',
      primaryCtaLabel: 'Iniciar chamada traduzida grátis',
      secondaryCtaLabel: 'Testar microfone no Lab',
      panelKicker: 'ÁUDIO MULTICANAL EM TEMPO REAL',
      panelTurns: [
        { meta: 'FALANTE (INGLÊS · NOVA YORK)', main: '“Let’s finalize the Q2 launch schedule before Friday.”', sub: 'Legendas fluem na hora enquanto a frase se completa.' },
        { meta: 'OUVINTE A (PORTUGUÊS · BRASIL / PORTUGAL)', main: '“Vamos finalizar o cronograma de lançamento do segundo trimestre antes de sexta-feira.”', sub: 'Faixa de áudio em português · Voz original suavizada.' },
        { meta: 'OUVINTE B (JAPONÊS · TÓQUIO)', main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」', sub: 'Faixa simultânea em japonês—ninguém espera na fila.' },
      ],
      sections: [
        {
          kicker: 'FEITO PARA CONVERSAS REAIS',
          heading: 'Zero downloads para clientes. CallKit nativo no iPhone para sua equipe.',
          intro: 'Chamadas internacionais travam quando clientes externos precisam baixar aplicativos ou confirmar cadastro.',
          cards: [
            { title: 'Links de convidado e QR Codes imediatos', body: 'Envie um link ou QR Code. O cliente abre no Safari ou Chrome, escolhe entre 61 idiomas e fala na hora.' },
            { title: 'Ligações diretas 1 a 1 com CallKit no iPhone', body: 'Ligue direto para contatos salvos com toque nativo na tela bloqueada do iPhone.' },
            { title: 'Salas em grupo, tela compartilhada e modo intérprete', body: 'Compartilhe planilhas e apresentações ou ative o modo Transmissão / Intérprete.' },
          ],
        },
        {
          kicker: 'POR QUE TRADUÇÃO POR FRASE IMPORTA',
          heading: 'Dois relógios: legenda imediata para os olhos, frases completas para os ouvidos',
          intro: 'Traduzir palavra por palavra erra a ordem gramatical em vários idiomas. A Lalia separa texto em tempo real e voz por cláusulas.',
          cards: [
            { title: 'Retorno visual imediato', body: 'Reconhecimento de fala e legendas preliminares surgem na tela enquanto a pessoa fala.' },
            { title: 'Voz neural natural por frase', body: 'Assim que um pensamento fecha, a Lalia entrega uma fala fluida e natural na faixa privada de cada ouvinte.' },
          ],
        },
      ],
      faqs: [
        { q: 'Três ou mais idiomas podem participar juntos?', a: 'Sim. Cada participante recebe sua própria faixa de áudio traduzida ao mesmo tempo.' },
        { q: 'Convidados externos precisam de conta ou plano pago?', a: 'Não. Apenas o organizador precisa de workspace na Lalia.' },
        { q: 'Quando contratar um intérprete humano certificado?', a: 'Para audiências judiciais, atendimentos clínicos ou atos regulatórios formais, utilize sempre um intérprete profissional habilitado.' },
      ],
    },
    'zoom-live-translation': {
      eyebrow: 'FLUXOS ZOOM · VOZ AO VIVO & NOTAS IA',
      title: 'Tradução ao vivo no Zoom e notas IA multilíngues — Lalia',
      description: 'Use o anotador IA da Lalia no Zoom para transcrições e resumos—e abra salas Lalia sem download quando precisar de tradução falada.',
      h1Lead: 'Reuniões multilíngues e notas IA',
      h1Mint: 'para equipes que usam Zoom.',
      lead: 'Mantenha a Lalia nos seus convites do Zoom para atas automáticas e abra uma sala Lalia no navegador sempre que a conversa pedir tradução de voz ao vivo.',
      primaryCtaLabel: 'Começar grátis com Zoom e Lalia',
      secondaryCtaLabel: 'Comparar legendas vs. voz ao vivo',
      panelKicker: 'DUAS FORMAS DE USAR COM ZOOM',
      panelTurns: [
        { meta: 'MODO 1 · MANTER NO ZOOM', main: 'Notetaker IA automático em links Zoom', sub: 'Gravação, falantes identificados, tradução pós-call e resumo em PDF.' },
        { meta: 'MODO 2 · VOZ TRADUZIDA AO VIVO', main: 'Compartilhe um link Lalia no navegador', sub: 'Clientes entram sem instalar nada e ouvem tradução em 61 idiomas.' },
      ],
      sections: [
        {
          kicker: 'FIM DO CANSAÇO COM LEGENDAS',
          heading: 'Por que times globais combinam Lalia e Zoom',
          intro: 'Legendas funcionam em palestras passivas, mas vendas, suporte e alinhamentos técnicos pedem voz natural sem tirar os olhos da tela compartilhada.',
          table: {
            headers: ['Cenário', 'Complementos só de legenda', 'Com Lalia Workspace'],
            rows: [
              ['Cliente fala português/espanhol, você inglês', 'Todos leem legendas pequenas sob os slides', 'Voz traduzida natural + legendas bilíngues em sala Lalia'],
              ['Exigência para convidados', 'Geralmente pede app ou login', 'Link de navegador instantâneo no celular ou computador'],
              ['Calls diárias em inglês no Zoom', 'Exige outra ferramenta de atas', 'Notetaker IA entra pelo Google Agenda ou Outlook'],
              ['Custo inicial', 'Licenças pagas por anfitrião', 'Grátis: 60 min participante + 60 min tradução/mês'],
            ],
          },
        },
        {
          kicker: 'PRONTO EM 2 MINUTOS',
          heading: 'Sem burocracia de administrador no Zoom Marketplace',
          intro: 'Capture reuniões Zoom externas e conduza chamadas multilíngues imediatamente.',
          cards: [
            { title: '1. Conecte Google Agenda ou Outlook', body: 'A Lalia detecta links Zoom na agenda ou aceita URLs coladas na hora.' },
            { title: '2. Abra salas com voz quando precisar conversar livremente', body: 'Ideal para descoberta comercial e fornecedores internacionais.' },
            { title: '3. Centralize todas as transcrições', body: 'Gravações do Zoom e salas Lalia ficam juntas com decisões e tarefas.' },
          ],
        },
      ],
      faqs: [
        { q: 'O anotador Lalia entra em links Zoom de clientes externos?', a: 'Sim—cole o link ou convide o e-mail do seu espaço e aceite na sala de espera.' },
        { q: 'Como ter tradução de voz ao vivo em vez de só notas?', a: 'Crie uma sala na Lalia e envie o link web para o convidado.' },
        { q: 'Posso exportar atas para Notion ou Slack?', a: 'Sim, via Markdown, PDF, texto ou e-mail em 1 clique.' },
      ],
    },
    'google-meet-translation': {
      eyebrow: 'GOOGLE WORKSPACE & MEET · VOZ + AGENDA',
      title: 'Tradução no Google Meet e Anotador IA de Agenda — Lalia',
      description: 'Conecte o Google Agenda para capturar reuniões Meet automaticamente—ou abra salas web Lalia com voz traduzida em 61 idiomas.',
      h1Lead: 'Tradução por voz e notas IA para',
      h1Mint: 'equipes no Google Agenda.',
      lead: 'Sincronize o Google Agenda em dois cliques para resumir chamadas do Google Meet e mude para uma sala Lalia quando clientes precisarem ouvir a tradução ao vivo.',
      primaryCtaLabel: 'Conectar Google Agenda grátis',
      secondaryCtaLabel: 'Testar demo de voz',
      panelKicker: 'PARA QUEM USA GOOGLE WORKSPACE',
      panelTurns: [
        { meta: 'OAUTH GOOGLE AGENDA', main: 'Identifica links Meet automaticamente', sub: 'Ligue ou desligue o Notetaker por evento sem sair do painel.' },
        { meta: 'EXPERIÊNCIA DIRETO NO NAVEGADOR', main: 'A mesma praticidade de abrir um Meet', sub: 'Links de convidado abrem no Chrome ou Safari com voz em 61 idiomas.' },
      ],
      sections: [
        {
          kicker: 'ALÉM DAS LEGENDAS',
          heading: 'Quando legendas não bastam em reuniões de trabalho',
          intro: 'Equipes no Google Workspace gostam de links sem instalação. A Lalia mantém essa velocidade agregando voz traduzida e atas unificadas.',
          cards: [
            { title: 'Ouça a tradução naturalmente', body: 'Mantenha o foco em planilhas, códigos e protótipos enquanto ouve o idioma escolhido.' },
            { title: '61 idiomas liberados desde o plano gratuito', body: '60 min de participante e 60 min de tradução mensais sem cartão.' },
            { title: 'Cobre Meet, Zoom, Teams e Webex', body: 'Mesmo usando Meet internamente, sua conexão de agenda captura links Zoom e Teams de clientes.' },
          ],
        },
      ],
      faqs: [
        { q: 'Como funciona a sincronização com o Google Agenda?', a: 'Autorize o Google Agenda via OAuth na aba Notetaker para listar e capturar chamadas.' },
        { q: 'Convidados precisam de conta Google?', a: 'Não. Qualquer navegador moderno no celular ou PC funciona sem cadastro.' },
        { q: 'Posso desconectar ou apagar transcrições depois?', a: 'Sim, a qualquer momento nas Configurações.' },
      ],
    },
    'microsoft-teams-translation': {
      eyebrow: 'MICROSOFT OUTLOOK & TEAMS · MULTILÍNGUE',
      title: 'Notas Multilíngues no Microsoft Teams e Voz ao Vivo — Lalia',
      description: 'Sincronize o Microsoft Outlook para resumir reuniões Teams e atenda clientes globais em salas Lalia sem atrito de tenant convidado.',
      h1Lead: 'Clareza multilíngue para',
      h1Mint: 'fluxos Outlook e Teams.',
      lead: 'Capture reuniões internas do Teams pela agenda do Outlook e evite bloqueios de login externo usando salas Lalia traduzidas direto no navegador.',
      primaryCtaLabel: 'Conectar Outlook ou começar grátis',
      secondaryCtaLabel: 'Abrir demo de voz',
      panelKicker: 'OUTLOOK + CLIENTES EXTERNOS',
      panelTurns: [
        { meta: 'SINCRONIZAÇÃO MICROSOFT OUTLOOK', main: 'Captura automática no Teams e Webex', sub: 'Sincroniza eventos do Outlook e entrega transcrições e tarefas por IA.' },
        { meta: 'SEM ATRITO DE GUEST TENANT', main: 'Fim dos erros de acesso externo', sub: 'Parceiros globais entram pelo navegador na Lalia e falam seu idioma na hora.' },
      ],
      sections: [
        {
          kicker: 'PARA TIMES GLOBAIS',
          heading: 'Capture Teams internamente. Converse com parceiros em qualquer idioma.',
          intro: 'Empresas usam Outlook e Teams internamente, mas fornecedores e clientes externos travam em permissões entre tenants e barreiras de idioma.',
          cards: [
            { title: 'OAuth nativo do Microsoft Outlook', body: 'Conecte o calendário Microsoft 365 para capturar reuniões Teams com atas estruturadas.' },
            { title: 'Salas navegador em 1 clique para externos', body: 'Envie um link Lalia para fornecedores no exterior ouvirem tradução falada em 61 idiomas.' },
            { title: 'Relatórios em PDF e e-mail', body: 'Compartilhe decisões e transcrições bilíngues por e-mail ao encerrar a chamada.' },
          ],
        },
      ],
      faqs: [
        { q: 'A Lalia integra com o Microsoft Outlook?', a: 'Sim, via OAuth seguro para Teams, Zoom, Google Meet e Webex.' },
        { q: 'Posso enviar a Lalia para um link único do Teams?', a: 'Sim, colando a URL diretamente ou convidando o e-mail do seu espaço.' },
        { q: 'Quantos idiomas são suportados?', a: '61 idiomas e variantes regionais (incluindo Português do Brasil e de Portugal).' },
      ],
    },
  },
  ja: {
    'ai-meeting-notetaker': {
      eyebrow: '外部会議 AI ノート · カレンダー自動連携',
      title: 'Zoom・Google Meet・Teams・Webex 対応 AI 議事録ノートテイカー — Lalia',
      description: 'Google カレンダーや Microsoft Outlook を連携し、Zoom・Google Meet・Microsoft Teams・Webex に Lalia AI ノートテイカーを自動参加させて話者別文字起こしと要約を作成。',
      h1Lead: 'ひとつの AI ノートテイカーで',
      h1Mint: 'Zoom・Meet・Teams・Webex をカバー。',
      lead: '普段のカレンダー予定はそのままに、話者ラベル付き文字起こし・決定事項・アクション項目を一元化。会議後には61言語への翻訳も可能です。',
      primaryCtaLabel: '無料でカレンダー連携を始める',
      secondaryCtaLabel: 'ライブ音声デモを試す',
      panelKicker: 'LALIA ノートテイカーの 3 つの送信方法',
      panelTurns: [
        { meta: '01 · GOOGLE カレンダー & OUTLOOK', main: '予定されている会議へ自動同期', sub: 'Zoom / Meet / Teams / Webex の URL を検出し、会議ごとに参加可否を切替可能。' },
        { meta: '02 · URL 直接入力', main: '急な会議リンクをその場で貼り付け', sub: '予定外の外部コールにも数秒で Lalia を派遣できます。' },
        { meta: '03 · 専用招待メールアドレス', main: 'ワークスペース専用アドレスを招待', sub: 'どのカレンダー招待にもゲストとして Lalia を追加できます。' },
      ],
      sections: [
        {
          kicker: '既存ツールとそのまま併用',
          heading: '会話に集中して、議事録づくりは AI におまかせ。',
          intro: '自社が Google Meet でも、顧客が Microsoft Teams や Zoom を指定しても、Lalia が話者を識別して整理された記録を残します。',
          cards: [
            { title: '会議単位でオン/オフできるカレンダー連携', body: 'Google カレンダーや Microsoft Outlook を OAuth 連携するだけで、予定ごとに参加設定を管理できます。' },
            { title: '話者分離文字起こし＆録音再生', body: 'タイムスタンプ付きで発言を確認し、多国籍チーム向けに会議後の全文翻訳も行えます。' },
            { title: '要約・決定事項・アクション項目を即出力', body: 'ワンクリックで PDF、Markdown、テキスト保存や参加者へのメール送信が可能です。' },
          ],
        },
        {
          kicker: '使い分けガイド',
          heading: '外部 AI ノートテイカー vs. Lalia ライブ翻訳ルーム',
          intro: 'ひとつのアカウントで「外部会議の録音・要約」と「リアルタイム双方向音声翻訳」を両立できます。',
          table: {
            headers: ['機能', 'Lalia AI ノートテイカー (Zoom / Meet / Teams / Webex)', 'Lalia ライブルーム (ブラウザ & iOS)'],
            rows: [
              ['通話の場所', '既存の Zoom / Meet / Teams / Webex リンク内', 'Lalia WebRTC ルームまたは 1対1 ダイレクト通話'],
              ['会議中のライブ音声翻訳', '外部会議の音声には割り込みません', '対応 — 61言語でフレーズ単位の音声翻訳＆リアルタイム字幕'],
              ['話者別文字起こし・録音', '対応 — 参加時に自動記録', '対応 — 任意のクラウド録音＆バイリンガル文字起こし'],
              ['会議後の AI 要約・タスク抽出', '対応 — PDF / Markdown / テキスト / メール共有', '対応 — PDF / Markdown / テキスト / メール共有'],
              ['外部ゲストの参加方法', '通常の Zoom / Meet / Teams 招待', 'ダウンロード・アカウント不要のブラウザリンク / QRコード'],
            ],
          },
        },
      ],
      faqs: [
        { q: 'どの Web 会議プラットフォームに対応していますか？', a: 'Zoom、Google Meet、Microsoft Teams、Webex に対応しています。' },
        { q: 'Zoom や Teams の会議中に AI 音声が流れますか？', a: 'いいえ。外部プラットフォームでは録音・話者別文字起こし・会議後翻訳・AI要約を行います。ライブ音声翻訳が必要な場合は Lalia ルームをご利用ください。' },
        { q: '無料プランでも試せますか？', a: 'はい。毎月 参加60分・翻訳60分まで無料（クレジットカード不要）でテストできます。' },
      ],
    },
    'multilingual-video-calls': {
      eyebrow: 'リアルタイム音声翻訳 · 61言語対応',
      title: 'リアルタイム音声翻訳付き多言語ビデオ通話 — Lalia',
      description: '61言語でリアルタイム音声翻訳・ライブ字幕が使える多言語ビデオ通話＆1対1通話。ゲストはアプリ不要でブラウザから即参加。',
      h1Lead: '全員が自分の言葉で聴ける',
      h1Mint: '多言語ビデオ通話。',
      lead: '二言ごとに通訳を待つ必要はありません。Lalia では各自が言語を選ぶだけで、即時字幕と自然なフレーズ単位の翻訳音声が届きます。',
      primaryCtaLabel: '無料で翻訳通話を始める',
      secondaryCtaLabel: 'Translation Lab で音声テスト',
      panelKicker: 'マルチレーン音声翻訳アーキテクチャ',
      panelTurns: [
        { meta: '話者 (英語 · ニューヨーク)', main: '“Let’s finalize the Q2 launch schedule before Friday.”', sub: '文末が揃う間もリアルタイム字幕が先行表示。' },
        { meta: '聴き手 A (日本語 · 東京)', main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」', sub: '日本語専用トラックで再生 · 原音を自然にダッキング。' },
        { meta: '聴き手 B (スペイン語 · マドリード)', main: '“Definamos el calendario de lanzamiento del segundo trimestre antes del viernes.”', sub: 'スペイン語トラックも同時再生—待ち時間ゼロ。' },
      ],
      sections: [
        {
          kicker: '実践的な会話のために',
          heading: '顧客はアプリ不要。チームには iPhone ネイティブ着信 (CallKit)。',
          intro: '海外の取引先やクライアントがアプリのダウンロードやアカウント登録でつまずく心配がありません。',
          cards: [
            { title: 'ブラウザゲストリンク＆QRコード', body: 'URL を送るだけ。PC でもスマホの Safari / Chrome でも61言語から選んで即参加できます。' },
            { title: 'iPhone CallKit 対応 1対1ダイレクト通話', body: '登録済みメンバーを電話のように直接呼び出し、ロック画面にもネイティブ着信を表示します。' },
            { title: 'グループ会議・画面共有・通訳フロアモード', body: '資料を共有しながら対話し、大人数ではブロードキャスト／通訳モードへ切り替えられます。' },
          ],
        },
        {
          kicker: 'フレーズ確定翻訳が重要な理由',
          heading: '目には即時字幕、耳には文脈の通る自然な翻訳音声',
          intro: '日本語と英語は語順が逆（SOV と SVO）のため、単語単位の逐次発話は不自然になりがちです。Lalia は視覚と音声のタイミングを分けています。',
          cards: [
            { title: 'リアルタイム字幕で思考をすぐ把握', body: '話している最中から認識テキストと暫定訳を画面に表示します。' },
            { title: '節・フレーズ確定後にニューラル音声で発話', body: '自然な切れ目で確定翻訳を合成するため、日本語でも英語でも自然な意味で届きます。' },
          ],
        },
      ],
      faqs: [
        { q: '3言語以上が同じ会議に参加できますか？', a: 'はい。参加者ごとに独立した音声トラックで翻訳をお届けします。' },
        { q: '外部ゲストもアカウント登録が必要ですか？', a: 'いいえ、ゲストはアカウントもインストールも不要です。' },
        { q: '通訳者が必要なケースはありますか？', a: '裁判、医療診断、法的認証など高度な専門・規制分野では、必ず有資格の人間の通訳者をご手配ください。' },
      ],
    },
    'zoom-live-translation': {
      eyebrow: 'ZOOM 連携ワークフロー · ライブ音声 & AI ノート',
      title: 'Zoom 向けリアルタイム音声翻訳＆多言語 AI 議事録 — Lalia',
      description: 'Zoom 会議の AI 議事録自動取得と、ブラウザだけで使えるライブ音声翻訳ルームを組み合わせて海外との商談・開発をスムーズに。',
      h1Lead: 'Zoom チームのための',
      h1Mint: '多言語通話＆AI議事録。',
      lead: '日常の Zoom 予定には Lalia ノートテイカーで文字起こし・要約を残し、双方向のライブ音声翻訳が必要な商談や技術打合せではダウンロード不要の Lalia ルームを活用できます。',
      primaryCtaLabel: 'Zoom & Lalia を無料で試す',
      secondaryCtaLabel: '字幕 vs 音声翻訳の比較記事を読む',
      panelKicker: 'Zoom ユーザー向けの 2 つの活用法',
      panelTurns: [
        { meta: 'モード 1 · Zoom のまま記録', main: 'Zoom リンクへ AI ノートテイカーを自動派遣', sub: '録音・話者別文字起こし・事後翻訳・PDF/メール要約を取得。' },
        { meta: 'モード 2 · ライブ音声翻訳', main: 'Lalia ブラウザルームリンクを共有', sub: 'ゲストはアプリ不要で 61言語の翻訳音声をそのまま聴取。' },
      ],
      sections: [
        {
          kicker: '字幕疲れを解消',
          heading: 'グローバルチームが Zoom と Lalia を併用する理由',
          intro: '一方通行のウェビナーは字幕でも追えますが、画面共有しながらの製品デモや仕様検討には音声翻訳が力を発揮します。',
          table: {
            headers: ['利用シーン', '字幕のみのツール', 'Lalia ワークスペース'],
            rows: [
              ['日本語と英語での仕様検討', '画面下部の小さな字幕を追い続けて目が疲れる', 'Lalia ルームで自然な音声翻訳＋バイリンガル字幕を併用'],
              ['外部ゲストの準備', 'アプリ更新やアカウント要求が発生しやすい', 'PC/スマホのブラウザリンクだけで即参加'],
              ['通常の英語 Zoom 会議', '別の議事録ツールが別途必要', 'Google カレンダー / Outlook から AI ノートテイカーが自動記録'],
              ['開始コスト', '有料アドオン契約が前提', '無料枠（月 参加60分 + 翻訳60分・カード不要）ですぐ検証'],
            ],
          },
        },
        {
          kicker: '2 分でセットアップ',
          heading: 'IT 管理者のアプリ承認なしで開始可能',
          intro: '社外主催の Zoom 会議でもそのままノートテイカーで記録し、必要な時だけ翻訳ルームを開けます。',
          cards: [
            { title: '1. Google カレンダー / Outlook を連携', body: 'Zoom リンクを自動検出し、直前のリンク貼付にも対応します。' },
            { title: '2. 対話密度の高い会議は翻訳ルームで', body: '技術レビューや海外顧客との初回商談で威力を発揮します。' },
            { title: '3. 全会議の決定事項を一箇所に集約', body: 'Zoom 議事録も Lalia ルーム記録も同じ一覧から検索・共有できます。' },
          ],
        },
      ],
      faqs: [
        { q: '取引先が作成した Zoom URL にも参加できますか？', a: 'はい。URL を貼り付けるか専用アドレスを招待し、待機室で許可されれば録音・要約を開始します。' },
        { q: '会議後のメモではなく、リアルタイムの音声翻訳を使いたい場合は？', a: 'Lalia ルームを作成し、ブラウザ用ゲストリンクを参加者に共有してください。' },
        { q: '議事録のエクスポート形式は？', a: 'PDF、Markdown、テキスト、およびメール送信に対応しています。' },
      ],
    },
    'google-meet-translation': {
      eyebrow: 'GOOGLE WORKSPACE & MEET · 音声 + カレンダー連携',
      title: 'Google Meet 多言語翻訳＆カレンダー AI ノートテイカー — Lalia',
      description: 'Google カレンダー連携で Google Meet を自動記録し、ブラウザ完結の61言語ライブ音声翻訳も使える Lalia ワークフロー。',
      h1Lead: 'Google カレンダーチームのための',
      h1Mint: 'ライブ音声翻訳＆AI議事録。',
      lead: 'Google カレンダーを 2 クリックで連携して Google Meet の議事録を自動作成。海外顧客と声で直接やり取りしたい時は、同じブラウザ感覚で使える Lalia ルームを開けます。',
      primaryCtaLabel: '無料で Google カレンダー連携',
      secondaryCtaLabel: 'ライブ音声デモを試す',
      panelKicker: 'Google Workspace に馴染む設計',
      panelTurns: [
        { meta: 'GOOGLE カレンダー OAUTH', main: 'Meet リンクを自動検出し予定一覧へ表示', sub: '会議ごとに AI ノートテイカーの参加可否をワンクリック切替。' },
        { meta: 'ブラウザ完結 UX', main: 'Meet と同じ手軽さで 61 言語音声翻訳', sub: 'Chrome / Safari からインストール不要ですぐ話せます。' },
      ],
      sections: [
        {
          kicker: '字幕を超えて',
          heading: '作業を伴う会議で字幕だけでは足りない理由',
          intro: 'Google Workspace ユーザーはインストール不要の手軽さを重視します。Lalia はブラウザ完結のまま自然な音声翻訳とマルチプラットフォーム記録を提供します。',
          cards: [
            { title: '画面を見ながら耳で翻訳を聴く', body: 'スプレッドシートやデザイン画から目を離さず、母国語で会話を追えます。' },
            { title: '無料プランから 61 言語に対応', body: '毎月 60 分ずつ無料で試せるため小規模チームでも導入しやすい設計です。' },
            { title: 'Meet・Zoom・Teams・Webex を横断', body: '顧客から届く他社ツールの招待も、ひとつのカレンダー連携でまとめて記録します。' },
          ],
        },
      ],
      faqs: [
        { q: 'Google カレンダー連携はどのように行いますか？', a: 'Notetaker 画面から Google カレンダーを OAuth 認可するだけで予定が同期されます。' },
        { q: 'ゲストに Google アカウントは必要ですか？', a: '不要です。URL から誰でもブラウザで参加できます。' },
        { q: '後から連携解除やデータ削除はできますか？', a: 'はい、設定画面からいつでも解除・削除が可能です。' },
      ],
    },
    'microsoft-teams-translation': {
      eyebrow: 'MICROSOFT OUTLOOK & TEAMS · 多言語連携',
      title: 'Microsoft Teams 多言語 AI 議事録＆ライブ音声翻訳 — Lalia',
      description: 'Outlook カレンダー連携で Teams 会議の AI 議事録を自動生成し、外部取引先とはテナント制限のない Lalia ブラウザルームで61言語対話。',
      h1Lead: 'Outlook & Teams 環境に',
      h1Mint: '多言語の明快さを。',
      lead: 'Outlook 連携で社内外の Microsoft Teams 会議を自動記録。外部ゲストのテナント認証トラブルや言語の壁は、ブラウザで開く Lalia ルームでスマートに解消できます。',
      primaryCtaLabel: 'Outlook 連携・無料で始める',
      secondaryCtaLabel: 'ライブデモを開く',
      panelKicker: 'OUTLOOK + 社外パートナー対応',
      panelTurns: [
        { meta: 'MICROSOFT OUTLOOK 連携', main: 'Teams・Webex の自動録音と議事録生成', sub: '予定から自動同期し、話者ラベル付きテキストと決定事項を作成。' },
        { meta: '外部ゲスト制限なし', main: 'テナント間サインインの壁を回避', sub: '海外サプライヤーや顧客もブラウザから1タップで母国語会話。' },
      ],
      sections: [
        {
          kicker: 'グローバルビジネス向け',
          heading: '社内 Teams は自動記録。社外パートナーとはどの言語でも即対話。',
          intro: '社内標準が Outlook と Teams でも、海外サプライヤーや新規顧客がゲスト参加や英語対話でつまずくことは少なくありません。',
          cards: [
            { title: 'Microsoft Outlook 公式 OAuth 連携', body: 'Outlook カレンダーの Teams 会議を自動検出し、AI 要約とアクション項目を届けます。' },
            { title: '社外ゲスト用ワンクリック翻訳ルーム', body: 'Lalia のリンクを送るだけで、モバイルや PC のブラウザから 61 言語で会話できます。' },
            { title: 'PDF・メールで即共有', body: '会議終了後、関係者全員へ要約とバイリンガル文字起こしを送信できます。' },
          ],
        },
      ],
      faqs: [
        { q: 'Microsoft Outlook と連携できますか？', a: 'はい。Outlook OAuth で Teams・Zoom・Meet・Webex の予定を自動同期できます。' },
        { q: 'カレンダー連携なしで単発の Teams 会議に呼べますか？', a: 'はい。Teams URL を貼り付けるか、ワークスペース専用アドレスを招待してください。' },
        { q: '対応言語数は？', a: '61言語および主要地域方言に対応しています。' },
      ],
    },
  },
  'zh-CN': {
    'ai-meeting-notetaker': {
      eyebrow: '外部 AI 会议纪要 · 日历同步',
      title: '支持 Zoom、Google Meet、Teams 与 Webex 的 AI 会议记录助手 — Lalia',
      description: '连接 Google 日历或 Microsoft Outlook，自动将 Lalia AI 会议记录助手派往 Zoom、Meet、Teams 和 Webex 通话，生成分说话人转写与智能摘要。',
      h1Lead: '一个 AI 会议助手，打通',
      h1Mint: 'Zoom、Meet、Teams 与 Webex。',
      lead: '保留您现有的日历邀请习惯，在同一个工作区集中保存分说话人转写、会议决议与行动项——会后支持 61 种语言文本互译。',
      primaryCtaLabel: '免费连接日历',
      secondaryCtaLabel: '体验实时语音演示',
      panelKicker: '派遣 LALIA 会议助手的 3 种方式',
      panelTurns: [
        { meta: '01 · GOOGLE 日历与 OUTLOOK', main: '自动同步已排期会议', sub: '自动识别 Zoom、Meet、Teams 与 Webex 链接，并支持单场开关控制。' },
        { meta: '02 · 临时会议链接', main: '随时粘贴任意实时会议 URL', sub: '几秒钟内即可将 Lalia 派往临时发起的外部通话。' },
        { meta: '03 · 专属工作区邮箱', main: '在日历中直接抄送或邀请助手邮箱', sub: '无论在电脑还是手机发日程，都能顺手拉入 Lalia 记录。' },
      ],
      sections: [
        {
          kicker: '融入您现有的工作流',
          heading: '专注当前沟通，把整理纪要交给 AI。',
          intro: '无论内部用 Google Meet，还是客户发来 Microsoft Teams 或 Zoom 链接，Lalia 都能稳定记录清晰纪要，无需对方更换工具。',
          cards: [
            { title: '日历 OAuth 授权与逐场控制', body: '连接一次 Google 日历或 Microsoft Outlook，即可按场次自由开启或跳过自动入会。' },
            { title: '分说话人转写与原声回放', body: '带时间戳精准区分每位发言人，并在会后一键翻译整篇记录方便跨语言团队阅读。' },
            { title: '结构化摘要、决议与待办清单', body: '一键生成高管摘要、决议清单与责任人待办，支持导出 PDF、Markdown 或直接群发邮件。' },
          ],
        },
        {
          kicker: '选择合适的工作模式',
          heading: '外部会议记录助手 vs. Lalia 实时语音翻译房间',
          intro: '一个工作区同时提供外部会议自动纪要与原生 61 语实时语音翻译通话。',
          table: {
            headers: ['能力对比', 'Lalia AI 会议助手 (Zoom / Meet / Teams / Webex)', 'Lalia 实时翻译房 (网页端与 iOS)'],
            rows: [
              ['通话发生位置', '在您现有的 Zoom、Meet、Teams 或 Webex 链接中', '在 Lalia WebRTC 房间或 1 对 1 直拨通话中'],
              ['会中实时语音翻译', '不会向外部平台音频注入语音', '支持 — 61 种语言整句实时语音播报与双语字幕'],
              ['分说话人转写与录音', '支持 — 入会后自动捕获', '支持 — 按需开启云端录音与双语文字记录'],
              ['会后 AI 摘要与待办', '支持 — PDF、Markdown、纯文本及一键邮件发送', '支持 — PDF、Markdown、纯文本及一键邮件发送'],
              ['外部访客体验', '沿用常规 Zoom / Meet / Teams 邀请', '免下载、免注册浏览器链接或扫码加入'],
            ],
          },
        },
      ],
      faqs: [
        { q: 'Lalia AI 会议记录助手支持哪些视频平台？', a: '支持 Zoom、Google Meet、Microsoft Teams 和 Webex，可通过 Google 日历/Outlook 同步、直接粘贴链接或日历邮箱邀请接入。' },
        { q: '外部会议助手会在 Zoom 或 Teams 里直接播报翻译语音吗？', a: '不会。在外部平台会议中助手负责录音、分说话人转写、会后翻译和 AI 摘要；如需会中双向实时语音翻译，请使用 Lalia 翻译房间。' },
        { q: '免费版可以用 AI 会议助手吗？', a: '可以。免费版每月包含 60 分钟参会时长和 60 分钟翻译时长，无需绑定信用卡。' },
      ],
    },
    'multilingual-video-calls': {
      eyebrow: '实时语音翻译 · 61 种语言',
      title: '支持实时语音翻译的多语言视频通话 — Lalia',
      description: '发起支持 61 种语言的实时语音翻译视频会议与 1 对 1 通话，客户点开浏览器链接即可加入，免下载安装。',
      h1Lead: '让每个人都能听懂自己语言的',
      h1Mint: '多语言视频通话。',
      lead: '告别每说两句就停下来等转述的尴尬。在 Lalia 中，每位参会者自选母语，一边看流式实时字幕，一边听清晰自然的整句神经网络翻译语音。',
      primaryCtaLabel: '免费发起翻译通话',
      secondaryCtaLabel: '在演示实验室测试麦克风',
      panelKicker: '多通道实时音频架构',
      panelTurns: [
        { meta: '发言人 (英语 · 纽约)', main: '“Let’s finalize the Q2 launch schedule before Friday.”', sub: '句子尚未说完时，实时字幕已先行滚动显示。' },
        { meta: '听众 A (简体中文 · 上海 / 深圳)', main: '“让我们在周五前敲定第二季度的发布时间表。”', sub: '独立中文音轨播报 · 原声自动轻柔闪避。' },
        { meta: '听众 B (日语 · 东京)', main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」', sub: '同步日语独立音轨——所有人零等待同时收听。' },
      ],
      sections: [
        {
          kicker: '专为真实跨境对话打造',
          heading: '客户零下载即可入会，团队支持 iPhone 原生 CallKit 来电。',
          intro: '跨境业务沟通往往卡在第一步：让海外客户或供应商先安装软件、注册验证账号。',
          cards: [
            { title: '浏览器访客链接与扫码加入', body: '发送一条链接或展示二维码，对方用电脑或手机 Safari / Chrome 打开，从 61 种语言中选择母语即可对话。' },
            { title: 'iPhone 原生 CallKit 1 对 1 直拨', body: '工作区联系人可像拨打电话一样直接呼叫，支持锁屏界面全屏原生来电提醒。' },
            { title: '多人房间、屏幕共享与同传主持模式', body: '边共享图纸表格边实时语音沟通，大型会议还可开启广播/译员控麦模式。' },
          ],
        },
        {
          kicker: '为何整句提交比逐词流式更准确',
          heading: '双时钟机制：眼睛看实时流式字幕，耳朵听完整达意语音',
          intro: '逐词播报容易在语序差异大的语言间说出残缺错句。Lalia 将屏幕即时字幕与整句语音合成分离。',
          cards: [
            { title: '即时视觉反馈', body: '语音识别与草稿字幕随口同步流式出现，第一时间掌握讲话方向。' },
            { title: '自然停顿后整句语音播报', body: '说话完成一个完整分句后，系统在每位听众的专属语言音轨上清晰播报顺畅译文。' },
          ],
        },
      ],
      faqs: [
        { q: '同一场会议可以同时使用三种以上语言吗？', a: '可以。每位参会者拥有独立的翻译音频通道，中、英、西、日可同时顺畅互听。' },
        { q: '外部访客需要注册 Lalia 账号或付费吗？', a: '不需要。访客免注册直接使用，时长由发起方工作区额度统一计量。' },
        { q: '什么情况仍建议聘请人工认证口译？', a: '法庭庭审、医疗临床诊断或受法规严格监管的正式程序，请务必安排持证专业人工口译员。' },
      ],
    },
    'zoom-live-translation': {
      eyebrow: 'ZOOM 协作方案 · 实时语音与 AI 纪要',
      title: 'Zoom 实时语音翻译与多语言 AI 会议纪要 — Lalia',
      description: '在日常 Zoom 会议中自动派遣 Lalia 记笔记并翻译纪要，需要实时语音翻译时一键改用免下载的 Lalia 网页房间。',
      h1Lead: '专为 Zoom 团队打造的',
      h1Mint: '多语言会议与 AI 纪要。',
      lead: '日常 Zoom 日程继续交给 Lalia AI 助手自动生成分说话人纪要；当海外客户或供应商需要双向实时语音翻译时，直接发一条免下载的 Lalia 房间链接。',
      primaryCtaLabel: '免费搭配 Zoom 使用 Lalia',
      secondaryCtaLabel: '阅读字幕与语音对比指南',
      panelKicker: 'ZOOM 团队的两种用法',
      panelTurns: [
        { meta: '模式 1 · 留在 ZOOM 开会', main: 'Zoom 链接自动派驻 Lalia AI 助手', sub: '自动录音、区分说话人、会后翻译并导出 PDF / 邮件纪要。' },
        { meta: '模式 2 · 实时语音翻译', main: '发送 Lalia 浏览器房间链接', sub: '客户无需下载安装，直接在浏览器听取 61 语实时译音。' },
      ],
      sections: [
        {
          kicker: '告别紧盯字幕的疲劳',
          heading: '为何跨境团队将 Lalia 与 Zoom 结合使用',
          intro: '纯看字幕只适合单向收听宣讲；一旦需要共享 CAD 图纸、报价表或产品界面实时讨论，听译语音才能保持眼神专注与对话节奏。',
          table: {
            headers: ['场景', '仅靠字幕插件', '搭配 Lalia 工作区'],
            rows: [
              ['中文/西语客户与英文团队沟通', '双方一边看共享文件一边费力盯底部小字', '在 Lalia 房间各听母语语音，并保留双语字幕核对数字'],
              ['外部客户软件要求', '经常需要安装桌面端或登录账号', '电脑/手机浏览器点开即入，零安装成本'],
              ['日常纯英文内部 Zoom 会议', '需另购专门的会议记录工具', '通过 Google 日历/Outlook 自动参会并发送待办邮件'],
              ['上手门槛', '通常需按席位购买付费插件', '免费版每月含 60 分钟参会 + 60 分钟翻译（无需绑卡）'],
            ],
          },
        },
        {
          kicker: '两分钟完成配置',
          heading: '无需折腾 Zoom 应用市场管理员审批',
          intro: '无需 IT 审批即可记录外部客户发来的 Zoom 会议，或主持多语言商业洽谈。',
          cards: [
            { title: '1. 同步 Google 日历或 Outlook', body: '自动识别日程中的 Zoom 链接，也支持临时开会前手动粘贴 URL。' },
            { title: '2. 需要实时对讲时开启 Lalia 房间', body: '适用于跨国销售探索、工厂验货与技术支持。' },
            { title: '3. 所有纪要与决议统一归档', body: 'Zoom 录制的会议与 Lalia 房间纪要集中保存在同一处，方便检索导出。' },
          ],
        },
      ],
      faqs: [
        { q: 'Lalia 助手能加入客户发起的 Zoom 会议吗？', a: '可以。在控制台粘贴对方的 Zoom 链接或抄送工作区邮箱，主持人从等候室放行后即可记录并总结。' },
        { q: '如果想要实时双向语音翻译怎么办？', a: '在 Lalia 中创建会议并分享访客链接，各方即可使用 61 种语言实时语音互译。' },
        { q: '支持哪些导出方式？', a: '支持 PDF、Markdown、纯文本以及一键向参会者发送格式化的邮件纪要。' },
      ],
    },
    'google-meet-translation': {
      eyebrow: 'GOOGLE WORKSPACE & MEET · 语音 + 日历',
      title: 'Google Meet 实时翻译与日历 AI 会议纪要 — Lalia',
      description: '授权 Google 日历即可自动记录 Google Meet 纪要，并随时发起浏览器免下载的 61 语实时语音翻译通话。',
      h1Lead: '为 Google 日历团队打造的',
      h1Mint: '语音翻译与 AI 会议纪要。',
      lead: '两步连接 Google 日历即可让 Lalia AI 助手自动整理 Meet 会议纪要；当涉外沟通需要实时口语翻译时，直接启用同样轻快的网页版 Lalia 房间。',
      primaryCtaLabel: '免费连接 Google 日历',
      secondaryCtaLabel: '体验实时语音演示',
      panelKicker: '贴合 GOOGLE WORKSPACE 习惯',
      panelTurns: [
        { meta: 'GOOGLE 日历 OAUTH', main: '自动识别日程中的 Meet 链接', sub: '可在面板中逐场切换是否派遣 AI 会议助手。' },
        { meta: '网页直连体验', main: '像打开 Meet 一样零安装进入', sub: 'Chrome 或 Safari 点击即用，支持 61 语实时语音翻译与字幕。' },
      ],
      sections: [
        {
          kicker: '不止于字幕',
          heading: '当协作沟通光靠滚动字幕不够用时',
          intro: 'Google Workspace 团队看重“点开网页即开会”的高效。Lalia 延续了浏览器原生体验，并补齐实时语音互译与跨平台纪要。',
          cards: [
            { title: '听得见的实时翻译', body: '不必在共享表格、代码或设计稿时频频低头看字幕。' },
            { title: '全系 61 种语言无高价版本门槛', body: '免费版每月直接提供 60 分钟参会与 60 分钟翻译额度。' },
            { title: '同时兼容 Meet、Zoom、Teams 与 Webex', body: '即使内部常用 Meet，客户发来的 Zoom 或 Teams 邀请也能通过同一日历连接自动记录。' },
          ],
        },
      ],
      faqs: [
        { q: 'Google 日历同步如何开启？', a: '登录 Lalia 打开 Notetaker 页面完成 OAuth 授权，即可同步未来日程并开启记录。' },
        { q: '外部访客需要 Google 账号才能进 Lalia 吗？', a: '不需要，任何主流桌面或手机浏览器直接填写姓名选择语言即可加入。' },
        { q: '可以随时解除日历关联或删除记录吗？', a: '可以，在设置或单场会议详情中随时移除。' },
      ],
    },
    'microsoft-teams-translation': {
      eyebrow: 'MICROSOFT OUTLOOK & TEAMS · 跨语言协作',
      title: 'Microsoft Teams 多语言会议纪要与实时语音翻译 — Lalia',
      description: '同步 Outlook 日历自动捕获 Teams 会议重点，并用免跨租户登录的 Lalia 浏览器链接与海外客户供应商实时语音沟通。',
      h1Lead: '为 Outlook 与 Teams 团队带来',
      h1Mint: '无障碍跨语言沟通。',
      lead: '通过 Outlook 同步自动为内部 Microsoft Teams 会议生成 AI 纪要；遇上海外客户因跨租户权限或语言障碍不便加入 Teams 时，发送 Lalia 浏览器链接即可畅聊。',
      primaryCtaLabel: '连接 Outlook 或免费开始',
      secondaryCtaLabel: '体验实时语音演示',
      panelKicker: 'OUTLOOK 同步 + 无障碍外联',
      panelTurns: [
        { meta: 'MICROSOFT OUTLOOK 同步', main: 'Teams 与 Webex 会议自动记录', sub: '自动拉取日程并生成分说话人转写与决议待办。' },
        { meta: '免跨租户访客困扰', main: '跳过繁琐的外部来宾账号验证', sub: '海外供应商与客户打开浏览器选好母语即刻开始语音沟通。' },
      ],
      sections: [
        {
          kicker: '助力跨国业务与供应链',
          heading: 'Teams 内部自动留档，外部伙伴用母语直接对齐。',
          intro: '企业内部习惯 Outlook 和 Teams，但海外工厂与中小企业客户常常卡在来宾权限切换和英语沟通上。',
          cards: [
            { title: '原生 Microsoft Outlook OAuth', body: '连接 Microsoft 365 / Outlook 日历，由 Lalia 助手自动记录 Teams 讨论并输出待办。' },
            { title: '为外部客户准备的一键网页房', body: '手机或电脑浏览器一点即通，支持 61 种语言整句语音翻译与双语字幕。' },
            { title: '可分享的 PDF 与邮件简报', body: '散会后立即通过邮件向各相关方分发执行摘要、关键决议与双语记录。' },
          ],
        },
      ],
      faqs: [
        { q: 'Lalia 支持连接 Microsoft Outlook 日历吗？', a: '支持。通过 OAuth 授权后可自动同步 Teams、Zoom、Google Meet 和 Webex 会议。' },
        { q: '不想连整本 Outlook 日历，只想记录单场 Teams 可以吗？', a: '可以。直接在工作区粘贴单场 Teams 链接，或把工作区专用邮箱添加到该场会议邀请即可。' },
        { q: '在外部房间支持哪些语言？', a: '支持中文（简体）、英语、日语、韩语、德语、法语、西班牙语、葡萄牙语、越南语等 61 种语言与方言。' },
      ],
    },
  },
};

export function getLocalizedPillarPage(basePage, locale) {
  if (!locale || locale === 'en') return basePage;
  const loc = PILLAR_I18N[locale]?.[basePage.slug];
  const chrome = PILLAR_UI_CHROME[locale];
  if (!loc || !chrome) return basePage;

  return {
    ...basePage,
    eyebrow: loc.eyebrow,
    title: loc.title,
    description: loc.description,
    h1Lead: loc.h1Lead,
    h1Mint: loc.h1Mint,
    lead: loc.lead,
    primaryCta: { ...basePage.primaryCta, label: loc.primaryCtaLabel },
    secondaryCta: { ...basePage.secondaryCta, label: loc.secondaryCtaLabel },
    audioSample: basePage.audioSample
      ? {
          src: chrome.audioSrc || basePage.audioSample.src,
          label: chrome.audioLabel || basePage.audioSample.label,
        }
      : undefined,
    panelKicker: loc.panelKicker,
    panelTurns: loc.panelTurns,
    sections: basePage.sections.map((baseSec, idx) => {
      const locSec = loc.sections?.[idx];
      if (!locSec) return baseSec;
      return {
        ...baseSec,
        kicker: locSec.kicker,
        heading: locSec.heading,
        intro: locSec.intro,
        cards: locSec.cards || baseSec.cards,
        table: locSec.table || baseSec.table,
      };
    }),
    faqs: loc.faqs,
    relatedLinks: basePage.relatedLinks,
  };
}
