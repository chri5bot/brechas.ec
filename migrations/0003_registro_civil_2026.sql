-- Registro Civil del Ecuador (DIGERCIC): ciberataque confirmado de diciembre 2026
-- (con reivindicación masiva de datos biométricos en evaluación) y antecedente reivindicado de mayo 2026.

INSERT INTO empresas (id, nombre, sector, gran_empresa, publica, participacion_publica, privacidad) VALUES
  ('registrocivil', 'Registro Civil del Ecuador (DIGERCIC)', 'Administración', 1, 'organismo', NULL, 'https://www.registrocivil.gob.ec/');

-- 13. Registro Civil del Ecuador (26 de diciembre de 2026 — ciberataque confirmado; exfiltración masiva reivindicada por terceros aún en evaluación)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'registrocivil',
  '2026-12-26',
  'Muy alto',
  'confirmado',
  'Ciberataque con paralización de cédulas y pasaportes; presunta exfiltración biométrica en evaluación',
  'Ciberataque al Registro Civil del Ecuador paraliza emisión de cédulas y pasaportes a escala nacional',
  'Durante la madrugada del sábado 26 de diciembre de 2026 la Dirección General de Registro Civil, Identificación y Cedulación (DIGERCIC) sufrió un ciberataque contra su infraestructura tecnológica, confirmado oficialmente el domingo 27 de diciembre. El incidente obligó a suspender temporalmente la emisión de cédulas, pasaportes, otros trámites registrales y la Agencia Virtual en todo el Ecuador y en consulados en el exterior, manteniendo activas únicamente inscripciones de nacimientos y defunciones. Paralelamente, el 26 de diciembre un actor bajo el alias GordonFreeman1 afirmó en un foro clandestino (reportado por SOCRadar DarkMirror) haber comprometido servidores de la entidad mediante la vulnerabilidad CVE-2021-31602 en Pentaho, destruido 43 máquinas virtuales y servidores PKI, y extraído 23,38 millones de registros de personas, 34,86 millones de actas civiles, 166 millones de huellas dactilares y 16,7 millones de fotografías faciales y firmas digitales. A la fecha de revisión, la extracción de datos no ha sido confirmada oficialmente por el Registro Civil ni por la SPDP.',
  'Incidente confirmado de disponibilidad sobre infraestructura tecnológica de identidad nacional. Aún no existe confirmación oficial de exfiltración; la reivindicación de terceros (sin verificación independiente) menciona números de cédula, actas civiles, fotografías faciales de cédula, firmas digitales y registros de huellas dactilares de millones de ecuatorianos.',
  'El Registro Civil activó protocolos de seguridad informática, presentó una denuncia penal ante la Fiscalía General del Estado, desplegó equipos técnicos para recuperar sus sistemas y extendió la vigencia de las cédulas caducadas hasta el 31 de enero de 2027. La institución indicó que continúa evaluando posibles afectaciones a la información institucional. Bajo la LOPDP (arts. 43 y 46) y la Resolución SPDP-SPD-2026-0040-R, corresponde notificar a la SPDP en 5 días término si existe vulneración de seguridad.',
  'Asume un riesgo elevado de suplantación de identidad y fraudes bancarios o telefónicos: no valides trámites únicamente con tu número de cédula o foto, activa doble factor de autenticación (2FA) con app autenticadora en banca y correo, desconfía de llamadas o mensajes de WhatsApp sobre renovación urgente de cédulas o créditos y monitorea tu buró de crédito y movimientos bancarios.',
  '2026-12-28',
  '2027-01-10',
  'dni,contacto',
  '2026-12-26',
  '2026-12-26',
  '2026-12-27',
  NULL,
  0
);

-- 14. Registro Civil del Ecuador (5 de mayo de 2026 — reivindicación de datos biométricos sin confirmación oficial; bajo inspección SPDP)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'registrocivil',
  '2026-05-05',
  'Muy alto',
  'reivindicado',
  'Presunta filtración de 14,8 millones de registros y 165 GB de fotos de cédula',
  'Alerta e investigación de la SPDP por presunta filtración de fotos de cédula y datos del Registro Civil',
  'El 5 de mayo de 2026 circuló en redes y foros clandestinos una publicación atribuyendo al Registro Civil del Ecuador la exposición de entre 14 y 15 millones de registros personales y 165 GB de fotografías de rostros de cédula (más de 10,6 millones de imágenes). El Registro Civil indicó que activó protocolos y descartó vulneraciones directas en su infraestructura actual, señalando la posibilidad de bases históricas de terceros. El 11 de mayo de 2026 el superintendente de Protección de Datos Personales (SPDP) inspeccionó las oficinas centrales y señaló que la ausencia de filtración era todavía «una hipótesis sujeta a verificación».',
  'Sin confirmación oficial de origen directo. Las muestras reportadas por prensa e investigadores incluían nombres completos, números de cédula, datos de identificación y fotografías faciales de cédulas ecuatorianas.',
  'El Registro Civil activó protocolos internos y negó una intrusión en sus sistemas vigentes. La SPDP realizó una inspección en las oficinas centrales en mayo de 2026 y mantuvo abierto el seguimiento sobre seis entidades.',
  'Dado que los datos biométricos faciales no pueden cambiarse como una contraseña, evita servicios que autentiquen identidad solo con foto de cédula sin prueba de vida robusta, activa 2FA en todas tus cuentas financieras y desconfía de mensajes que utilicen tus datos exactos para generar confianza.',
  '2026-12-28',
  '2027-02-01',
  'dni,contacto',
  NULL,
  '2026-05-05',
  '2026-05-05',
  NULL,
  0
);

-- Fuentes públicas verificadas (sin enlaces a foros clandestinos ni archivos filtrados)
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('registrocivil', '2026-12-26', 0, 'Primicias · Registro Civil suspende la emisión de cédulas y pasaportes tras ciberataque', 'https://www.primicias.ec/sociedad/registro-civil-suspension-cedulas-pasaportes-ataque-informatico-ecuador-140373/'),
  ('registrocivil', '2026-12-26', 1, 'Ecuavisa · Registro Civil suspende emisión de cédulas y pasaportes a escala nacional tras ataque cibernético', 'https://www.ecuavisa.com/ecuador/registro-civil-suspende-emision-cedulas-pasaportes-ataque-cibernetico-20261227-0036.html'),
  ('registrocivil', '2026-12-26', 2, 'Teleamazonas · Registro Civil sufre ciberataque: qué ocurrió y qué trámites no han sido suspendidos', 'https://www.teleamazonas.com/actualidad/noticias/ecuador/registro-civil-ciberataque-cedulas-tramites-137004/'),
  ('registrocivil', '2026-12-26', 3, 'Extra · Ataque cibernético al Registro Civil: ¿están en riesgo los datos personales de los ecuatorianos?', 'https://www.extra.ec/noticia/ecuador/ataque-cibernetico-registro-civil-estan-riesgo-datos-personales-ecuatorianos-172080.html'),
  ('registrocivil', '2026-12-26', 4, 'SOCRadar · Reporte técnico sobre la reivindicación sin confirmar de GordonFreeman1 (16,7M fotos y 166M huellas)', 'https://socradar.io/blog/ecuador-civil-registry-ebay-ibuypower-mouser/'),
  ('registrocivil', '2026-12-26', 5, 'MS Consultores (Sentinel) · Análisis LOPDP sobre el ciberataque al Registro Civil del Ecuador', 'https://msconsultores.com.ec/sentinel/articulos/ciberataque-registro-civil-ecuador-proteccion-de-datos/'),

  ('registrocivil', '2026-05-05', 0, 'Primicias · Presunta filtración de 165 GB de fotos de cédula y datos atribuidos al Registro Civil', 'https://www.primicias.ec/ciencia-tecnologia/filtracion-registro-civil-ecuador-fotos-cedula-datos-biometricos-122005/'),
  ('registrocivil', '2026-05-05', 1, 'Primicias · SPDP: que el Registro Civil no haya sufrido filtración es una hipótesis sujeta a verificación', 'https://www.primicias.ec/sociedad/filtracion-registro-civil-ecuador-superintendente-proteccion-datos-122493/'),
  ('registrocivil', '2026-05-05', 2, 'Teleamazonas · Superintendente de Datos no descarta filtración en el Registro Civil', 'https://www.teleamazonas.com/programacion/de-lunes-a-lunes/noticias/superintendente-datos-no-descarta-filtracion-registro-civil-caso-investiga/');
