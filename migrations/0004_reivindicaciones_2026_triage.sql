-- Lote verificado de reivindicaciones de ransomware en Ecuador (julio–diciembre 2026).
-- Todas las entidades fueron verificadas como organizaciones ecuatorianas reales;
-- al no existir comunicado oficial ni resolución de la SPDP a la fecha de revisión,
-- se clasifican estrictamente como `verificacion = 'reivindicado'` con revisión programada.

INSERT INTO empresas (id, nombre, sector, gran_empresa, publica, participacion_publica, privacidad) VALUES
  ('interlab', 'INTERLAB S.A.', 'Salud', 1, NULL, NULL, 'https://interlab.com.ec/'),
  ('iav', 'Importadora Alvarado Vásconez (IAV)', 'Comercio', 0, NULL, NULL, 'https://www.iav.com.ec/'),
  ('qrcsolutions', 'QRC Solutions', 'Servicios', 0, NULL, NULL, 'https://www.qrc-solutions.com/'),
  ('laguarda', 'LaGuarda (Plusbrand Ecuador)', 'Comercio', 0, NULL, NULL, 'https://www.laguarda.com.ec/'),
  ('quevedoponce', 'Quevedo & Ponce', 'Servicios', 0, NULL, NULL, 'https://quevedo-ponce.com/'),
  ('conauto', 'CONAUTO C.A.', 'Comercio', 1, NULL, NULL, 'https://www.conauto.com.ec/index.php/proteccion-de-datos/'),
  ('aneta', 'ANETA (Automóvil Club del Ecuador)', 'Transporte', 0, NULL, NULL, 'https://aneta.org.ec/'),
  ('mcdonaldsec', 'McDonald''s Ecuador', 'Hostelería', 1, NULL, NULL, 'https://mcdonalds.com.ec/'),
  ('galmack', 'Galmack S.A.', 'Comercio', 0, NULL, NULL, 'https://galmack.com.ec/'),
  ('inmot', 'Indian Motos Inmot S.A.', 'Comercio', 1, NULL, NULL, 'https://www.bajajecuador.com/politicas/terminos-y-condiciones'),
  ('asisken', 'Asisken Asistencia Médica S.A.', 'Salud', 0, NULL, NULL, 'https://asisken.com/proteccion-de-datos/');

-- 15. INTERLAB S.A. (Issue #3 · Spacebears · 2026-12-21)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'interlab',
  '2026-12-21',
  'Muy alto',
  'reivindicado',
  'Reivindicación de ransomware (Spacebears) sobre bases clínicas sin confirmación oficial',
  'INTERLAB S.A. listada por el grupo Spacebears con presunta exposición de datos de pacientes',
  'El 21 de diciembre de 2026 monitores públicos de ciberseguridad (Ransomware.live, Breachsense y Pulse Kalir) registraron la inclusión del laboratorio clínico ecuatoriano INTERLAB S.A. (interlab.com.ec) en el sitio de filtraciones del grupo Spacebears. El actor afirma haber exfiltrado bases de datos SQL de 10 años correspondientes a más de dos millones de pacientes, resultados de laboratorio y facturación. A la fecha de revisión, ni la empresa ni la SPDP han emitido confirmación oficial.',
  'Sin confirmar oficialmente. La publicación del actor menciona bases clínicas históricas de pacientes, resultados médicos, facturas y datos personales identificativos; no existe verificación independiente de su autenticidad ni alcance.',
  'No consta comunicado público oficial de INTERLAB S.A. ni resolución de la SPDP a la fecha de revisión. Esta ficha se clasifica como reivindicación de terceros y permanece abierta a actualización o rectificación oficial.',
  'Si te has realizado exámenes en INTERLAB, desconfía de correos, llamadas o mensajes de WhatsApp que mencionen resultados médicos, reembolsos o cobros urgentes y pidan claves o pagos. Consulta tus resultados únicamente en el portal oficial del laboratorio.',
  '2026-12-28',
  '2027-01-25',
  'salud,dni,contacto',
  NULL,
  '2026-12-21',
  '2026-12-21',
  NULL,
  0
);

-- 16. Importadora Alvarado Vásconez — IAV (Issue #4 · Qilin · 2026-12-11)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'iav',
  '2026-12-11',
  'Medio',
  'reivindicado',
  'Reivindicación de ransomware (Qilin) sin confirmación oficial',
  'Importadora Alvarado Vásconez (IAV) listada en el sitio de filtraciones de Qilin',
  'El 11 de diciembre de 2026 Ransomware.live y Breachsense registraron la publicación de Importadora Alvarado Vásconez Cía. Ltda. (iav.com.ec), distribuidora ecuatoriana de autopartes, en el portal de extorsión del grupo Qilin. No existe comunicado oficial de la empresa ni pronunciamiento de la SPDP confirmando una filtración de datos personales.',
  'Sin confirmar oficialmente. El listado del grupo no detalla de forma verificable si existen datos personales de clientes, colaboradores o proveedores comprometidos.',
  'No consta comunicado público de la empresa ni resolución de la SPDP a la fecha de revisión. La entrada se mantiene bajo revisión periódica y abierta a rectificación oficial.',
  'Si eres cliente mayorista, minorista o proveedor de IAV, verifica por teléfono oficial cualquier cambio de cuenta bancaria para transferencias y desconfía de facturas adjuntas inesperadas.',
  '2026-12-28',
  '2027-01-25',
  'contacto',
  NULL,
  '2026-12-11',
  '2026-12-11',
  NULL,
  0
);

-- 17. QRC Solutions (Issue #5 · SafePay · 2026-11-21)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'qrcsolutions',
  '2026-11-21',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware (SafePay) a empresa de cobranzas y call center sin confirmación oficial',
  'QRC Solutions Ecuador listada por el grupo de ransomware SafePay',
  'El 21 de noviembre de 2026 Ransomware.live y DeXpose registraron a QRC Solutions (qrc-solutions.com), firma ecuatoriana de contact center, cobranzas y soporte financiero, en el sitio de filtraciones del grupo SafePay. A la fecha de revisión no consta confirmación oficial de la empresa ni de la SPDP.',
  'Sin confirmar oficialmente. Al tratarse de un proveedor de servicios de cobranza y atención al cliente, el riesgo potencial afecta a datos de contacto, identificación y gestión comercial, aunque no se ha verificado oficialmente el contenido.',
  'No consta comunicado público de la empresa ni resolución de la SPDP a la fecha de revisión. Esta entrada se identifica explícitamente como reivindicación de terceros.',
  'Desconfía de llamadas o mensajes de WhatsApp que exijan pagos urgentes de deudas usando datos personales exactos y valida siempre cualquier obligación directamente con tu banco o acreedor oficial.',
  '2026-12-28',
  '2027-01-25',
  'dni,contacto',
  NULL,
  '2026-11-21',
  '2026-11-21',
  NULL,
  0
);

-- 18. LaGuarda (Issue #6 · LockBit 5 · 2026-11-18)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'laguarda',
  '2026-11-18',
  'Medio',
  'reivindicado',
  'Reivindicación de ransomware (LockBit 5) sin confirmación oficial',
  'LaGuarda Ecuador (laguarda.com.ec) listada por el grupo LockBit 5',
  'El 18 de noviembre de 2026 Ransomware.live registró a laguarda.com.ec (Corporación Plusbrand del Ecuador Cía. Ltda.), cadena ecuatoriana de distribución y comercio electrónico de vinos y licores, en el sitio de filtraciones atribuido a LockBit 5. A la fecha de revisión no existe confirmación oficial de la empresa ni de la SPDP.',
  'Sin confirmar oficialmente. No existe verificación independiente sobre si el incidente reivindicado comprometió datos de compradores en línea, facturación o únicamente documentos internos.',
  'No consta comunicado público de la empresa ni resolución de la SPDP a la fecha de revisión. La ficha permanece abierta a actualización o rectificación oficial.',
  'Si compraste en línea en LaGuarda, cambia la contraseña si la reutilizabas en otros sitios y desconfía de correos con promociones o enlaces de pago inesperados.',
  '2026-12-28',
  '2027-01-25',
  'contacto',
  NULL,
  '2026-11-18',
  '2026-11-18',
  NULL,
  0
);

-- 19. Quevedo & Ponce (Issue #7 · SafePay · 2026-10-31)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'quevedoponce',
  '2026-10-31',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware (SafePay) a estudio jurídico sin confirmación oficial',
  'Estudio jurídico Quevedo & Ponce listado por el grupo SafePay',
  'El 31 de octubre de 2026 Ransomware.live y Breachsense registraron al estudio jurídico ecuatoriano Quevedo & Ponce (quevedo-ponce.com), con sede en Quito, en el sitio de filtraciones del grupo SafePay. A la fecha de revisión no consta comunicado público de la firma ni resolución de la SPDP confirmando una exposición de datos.',
  'Sin confirmar oficialmente. No existe verificación independiente sobre si se vieron comprometidos expedientes legales, contratos, datos de clientes o documentos administrativos internos.',
  'No consta comunicado público oficial de la firma ni pronunciamiento de la SPDP a la fecha de revisión. Ficha clasificada como reivindicación de terceros abierta a rectificación.',
  'Si eres cliente o contraparte en trámites gestionados por el estudio, verifica por un canal alterno cualquier correo que solicite transferencias de honorarios, poderes o documentos sensibles.',
  '2026-12-28',
  '2027-01-25',
  'dni,contacto',
  NULL,
  '2026-10-31',
  '2026-10-31',
  NULL,
  0
);

-- 20. Policía Nacional del Ecuador (Issue #11 · HYFLOCK · 2026-10-13)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'policianacional',
  '2026-10-13',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware (HYFLOCK) sobre Comandancia General sin confirmación oficial',
  'Comandancia General de la Policía Nacional listada por el grupo HYFLOCK',
  'El 13 de octubre de 2026 Ransomware.live, SOCRadar y Pulse Kalir registraron una reivindicación del grupo HYFLOCK mencionando a la Comandancia General de la Policía Nacional del Ecuador (policia.gob.ec), tres días antes de una reivindicación separada del grupo The Gentlemen. A la fecha de revisión no existe confirmación oficial de la institución ni de la SPDP.',
  'Sin confirmar oficialmente. No se ha corroborado de manera independiente si la publicación corresponde a sistemas institucionales vigentes, información personal o datos administrativos.',
  'No consta comunicado oficial de la institución ni resolución de la SPDP confirmando filtración de datos personales a la fecha de revisión. Entrada sujeta a revisión periódica.',
  'No entregues copias de cédula, códigos de verificación ni pagos ante llamadas o mensajes que simulen citaciones o trámites policiales. Verifica cualquier notificación únicamente en dependencias oficiales.',
  '2026-12-28',
  '2027-01-25',
  'dni,contacto',
  NULL,
  '2026-10-13',
  '2026-10-13',
  NULL,
  0
);

-- 21. CONAUTO C.A. (Issue #10 · Qilin · 2026-10-12)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'conauto',
  '2026-10-12',
  'Medio',
  'reivindicado',
  'Reivindicación de ransomware (Qilin) sin confirmación oficial',
  'CONAUTO C.A. listada en el sitio de filtraciones del grupo Qilin',
  'El 12 de octubre de 2026 Ransomware.live registró a CONAUTO C.A. (conauto.com.ec), empresa ecuatoriana de comercialización automotriz e industrial con cobertura nacional, en el sitio de filtraciones del grupo Qilin. A la fecha de revisión no existe comunicado oficial de la empresa ni de la SPDP.',
  'Sin confirmar oficialmente. No existe detalle oficial ni verificación independiente sobre qué archivos internos o datos personales de clientes, colaboradores o proveedores habrían sido afectados.',
  'No consta comunicado público oficial de la empresa ni resolución de la SPDP a la fecha de revisión. Ficha clasificada como reivindicación de terceros y abierta a rectificación.',
  'Verifica por canales oficiales cualquier solicitud de actualización de cuentas bancarias o cobros de cartera a nombre de CONAUTO y desconfía de enlaces adjuntos inesperados.',
  '2026-12-28',
  '2027-01-25',
  'contacto',
  NULL,
  '2026-10-12',
  '2026-10-12',
  NULL,
  0
);

-- 22. ANETA — Automóvil Club del Ecuador (Issue #12 · Barracuda · 2026-10-02)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'aneta',
  '2026-10-02',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware (Barracuda) sobre clientes y correos sin confirmación oficial',
  'ANETA (Automóvil Club del Ecuador) listada por el grupo de ransomware Barracuda',
  'El 2 de octubre de 2026 Ransomware.live, SOCRadar y Pulse Kalir registraron al Automóvil Club del Ecuador — ANETA (aneta.org.ec) en el sitio de filtraciones del grupo Barracuda. El actor afirmó poseer bases de clientes y solicitudes, fotografías, documentos financieros y correos corporativos. A la fecha de revisión no existe confirmación oficial de la entidad ni de la SPDP.',
  'Sin confirmar oficialmente. La publicación de terceros alega datos de clientes, solicitudes de cursos o membresías, fotografías, documentos financieros y correos, sin verificación independiente.',
  'No consta comunicado público oficial de ANETA ni resolución de la SPDP a la fecha de revisión. Esta ficha se mantiene claramente separada como reivindicación de terceros.',
  'Si realizaste cursos de conducción o trámites con ANETA, desconfía de mensajes que ofrezcan renovación exprés de licencias o descuentos urgentes por enlaces externos y consulta siempre en aneta.org.ec.',
  '2026-12-28',
  '2027-01-25',
  'dni,contacto',
  NULL,
  '2026-10-02',
  '2026-10-02',
  NULL,
  0
);

-- 23. McDonald's Ecuador (Issue #13 · Vexy Ransomware · 2026-09-03)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'mcdonaldsec',
  '2026-09-03',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware (Vexy Ransomware) sin confirmación oficial',
  'McDonald''s Ecuador listada por el grupo Vexy Ransomware',
  'El 3 de septiembre de 2026 Ransomware.live, SOCRadar y Breachsense registraron a McDonald''s Ecuador (mcdonalds.com.ec), operación local de la cadena de restaurantes, en el portal de extorsión del grupo Vexy Ransomware. A la fecha de revisión no consta confirmación oficial de la empresa ni de la SPDP.',
  'Sin confirmar oficialmente. No existe verificación independiente sobre si el incidente reivindicado comprometió datos de consumidores, facturación, empleados o sistemas administrativos locales.',
  'No consta comunicado público oficial de McDonald''s Ecuador ni resolución de la SPDP a la fecha de revisión. La entrada se mantiene bajo revisión y abierta a rectificación oficial.',
  'Desconfía de correos, SMS o cupones falsos de McDonald''s que pidan datos de tarjeta o claves y gestiona pedidos únicamente desde la aplicación oficial.',
  '2026-12-28',
  '2027-01-25',
  'contacto',
  NULL,
  '2026-09-03',
  '2026-09-03',
  NULL,
  0
);

-- 24. Galmack S.A. (Issue #15 · Settra · 2026-08-16)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'galmack',
  '2026-08-16',
  'Medio',
  'reivindicado',
  'Reivindicación de ransomware (Settra) sobre documentos internos sin confirmación oficial',
  'Galmack S.A. (galmack.com.ec) listada por el grupo de ransomware Settra',
  'El 16 de agosto de 2026 Ransomware.live registró a Galmack S.A. (galmack.com.ec), empresa ecuatoriana del sector concesionario automotriz con sede en Guayaquil, en el portal de filtraciones del grupo Settra, que afirmó haber accedido a documentación interna corporativa. No existe confirmación oficial de la empresa ni de la SPDP.',
  'Sin confirmar oficialmente. El actor menciona documentos internos de gestión del grupo automotriz; no se ha verificado si incluye datos personales de compradores de vehículos o personal.',
  'No consta comunicado público de la empresa ni resolución de la SPDP a la fecha de revisión. Entrada clasificada como reivindicación de terceros pendiente de verificación.',
  'Si eres cliente o proveedor de Galmack, confirma por teléfono oficial cualquier correo que solicite anticipos, reservas de vehículos o cambios de cuentas bancarias.',
  '2026-12-28',
  '2027-01-25',
  'contacto',
  '2026-07-21',
  '2026-08-16',
  '2026-08-16',
  NULL,
  0
);

-- 25. Indian Motos Inmot S.A. (Issue #14 · Qilin · 2026-07-30)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'inmot',
  '2026-07-30',
  'Medio',
  'reivindicado',
  'Reivindicación de ransomware (Qilin) sin confirmación oficial',
  'Indian Motos Inmot S.A. listada en el sitio de filtraciones del grupo Qilin',
  'El 30 de julio de 2026 Ransomware.live registró a Indian Motos Inmot S.A. (inmot.com.ec), importadora y representante oficial de motocicletas Bajaj en Ecuador, en el portal de extorsión del grupo Qilin. A la fecha de revisión no existe confirmación oficial de la empresa ni de la SPDP.',
  'Sin confirmar oficialmente. No consta verificación independiente sobre el alcance del listado ni sobre la eventual exposición de datos personales de compradores, distribuidores o trabajadores.',
  'No consta comunicado público oficial de la empresa ni resolución de la SPDP a la fecha de revisión. Ficha clasificada como reivindicación de terceros abierta a rectificación.',
  'Si adquiriste una motocicleta o repuestos a través de la red de Indian Motos / Bajaj Ecuador, desconfía de mensajes que soliciten pagos urgentes de cuotas o matriculación por canales no oficiales.',
  '2026-12-28',
  '2027-01-25',
  'contacto',
  NULL,
  '2026-07-30',
  '2026-07-30',
  NULL,
  0
);

-- 26. Asisken Asistencia Médica S.A. (Issue #16 · Wallstreet · 2026-07-04)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'asisken',
  '2026-07-04',
  'Alto',
  'reivindicado',
  'Reivindicación de ransomware (Wallstreet) a medicina prepagada sin confirmación oficial',
  'Asisken Asistencia Médica S.A. listada por el grupo Wallstreet',
  'El 4 de julio de 2026 Ransomware.live registró a Asisken Asistencia Médica S.A. (asisken.com), empresa ecuatoriana de medicina prepagada con sede en Quito, en el sitio de filtraciones atribuido al grupo Wallstreet. A la fecha de revisión no consta comunicado oficial de la empresa ni resolución de la SPDP.',
  'Sin confirmar oficialmente. Por tratarse de una entidad de medicina prepagada, una eventual exposición involucraría datos de afiliados y salud, aunque no existe confirmación ni verificación independiente.',
  'No consta comunicado público de Asisken ni pronunciamiento de la SPDP a la fecha de revisión. La ficha se mantiene identificada como reivindicación de terceros y abierta a rectificación.',
  'Si eres afiliado de Asisken, desconfía de llamadas o mensajes que soliciten copagos urgentes o claves bancarias mencionando tu plan médico y verifica cualquier reembolso únicamente en los canales oficiales de la empresa.',
  '2026-12-28',
  '2027-01-25',
  'salud,dni,contacto',
  NULL,
  '2026-07-04',
  '2026-07-04',
  NULL,
  0
);

-- Fuentes públicas verificadas (monitores de amenazas; sin enlaces a dumps ni sitios .onion)
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('interlab', '2026-12-21', 0, 'Ransomware.live · Reivindicación de Spacebears contra INTERLAB S.A. (sin confirmación oficial)', 'https://www.ransomware.live/id/SU5URVJMQUIgUy5BLkBzcGFjZWJlYXJz'),
  ('interlab', '2026-12-21', 1, 'Breachsense · Ficha de reivindicación sin verificar sobre INTERLAB S.A.', 'https://www.breachsense.com/breaches/international-laboratories-services-interlab-data-breach/'),
  ('interlab', '2026-12-21', 2, 'Pulse Kalir · Reporte sobre publicación de Spacebears mencionando a INTERLAB S.A.', 'https://pulse.kalir.io/es/brief/ransomware-spacebears-publica-al-laboratorio-clinico-e8770031'),

  ('iav', '2026-12-11', 0, 'Ransomware.live · Listado de reivindicaciones en Ecuador (Qilin · IAV)', 'https://www.ransomware.live/country/ECU'),
  ('iav', '2026-12-11', 1, 'Breachsense · Ficha de reivindicación sin verificar sobre Importadora Alvarado', 'https://www.breachsense.com/breaches/importadora-alvarado-data-breach/'),

  ('qrcsolutions', '2026-11-21', 0, 'DeXpose · Reporte de reivindicación de SafePay contra QRC Solutions (Ecuador)', 'https://www.dexpose.io/safepay-strikes-qrc-solutions-with-ransomware-attack/'),
  ('qrcsolutions', '2026-11-21', 1, 'Ransomware.live · Listado de reivindicaciones en Ecuador (SafePay · QRC Solutions)', 'https://www.ransomware.live/country/ECU'),

  ('laguarda', '2026-11-18', 0, 'Ransomware.live · Listado de reivindicaciones en Ecuador (LockBit 5 · laguarda.com.ec)', 'https://www.ransomware.live/country/ECU'),

  ('quevedoponce', '2026-10-31', 0, 'Breachsense · Ficha de reivindicación sin verificar sobre Quevedo & Ponce', 'https://www.breachsense.com/breaches/quevedo-and-ponce-data-breach/'),
  ('quevedoponce', '2026-10-31', 1, 'Ransomware.live · Listado de reivindicaciones en Ecuador (SafePay · Quevedo & Ponce)', 'https://www.ransomware.live/country/ECU'),

  ('policianacional', '2026-10-13', 0, 'Ransomware.live · Reivindicación de HYFLOCK mencionando a Policía Nacional (sin confirmación oficial)', 'https://www.ransomware.live/id/RWN1YWRvciBwb2xpY2UgaGVhZHF1YXJ0ZXJzQEhZRkxPQ0s'),
  ('policianacional', '2026-10-13', 1, 'SOCRadar · Ficha de reivindicación de HYFLOCK (Ecuador police headquarters)', 'https://socradar.io/free-tools/ransomware-intelligence/victims/ecuador-police-headquarters-leak-hyflock-5f07f08e'),
  ('policianacional', '2026-10-13', 2, 'Pulse Kalir · Registro de claim HYFLOCK sobre policia.gob.ec', 'https://pulse.kalir.io/es/ransomware/hyflock/41aa77fc81'),

  ('conauto', '2026-10-12', 0, 'Ransomware.live · Listado de reivindicaciones en Ecuador (Qilin · ConAuto)', 'https://www.ransomware.live/country/ECU'),

  ('aneta', '2026-10-02', 0, 'Pulse Kalir · Registro de claim Barracuda sobre Automóvil Club del Ecuador ANETA', 'https://pulse.kalir.io/es/ransomware/barracuda/787e127971'),
  ('aneta', '2026-10-02', 1, 'SOCRadar · Resumen regional de reivindicaciones en Ecuador (ANETA)', 'https://socradar.io/data-breach/region/ecuador/'),

  ('mcdonaldsec', '2026-09-03', 0, 'Ransomware.live · Reivindicación de Vexy Ransomware contra McDonald''s Ecuador', 'https://www.ransomware.live/id/TWNEb25hbGQncyBFY3VhZG9yQFZleHkgUmFuc29td2FyZQ'),
  ('mcdonaldsec', '2026-09-03', 1, 'SOCRadar · Reporte sobre reivindicación de Vexy Ransomware contra McDonald''s Ecuador', 'https://socradar.io/data-breach/mcdonalds-ecuador-vexy-ransomware-ransomware-2026/'),
  ('mcdonaldsec', '2026-09-03', 2, 'Breachsense · Ficha de reivindicación sin verificar sobre McDonald''s Ecuador', 'https://www.breachsense.com/breaches/mcdonald-s-ecuador-data-breach/'),

  ('galmack', '2026-08-16', 0, 'Ransomware.live · Reivindicación de Settra contra Galmack S.A. (sin confirmación oficial)', 'https://www.ransomware.live/id/Z2FsbWFjay5jb20uZWNAc2V0dHJh'),

  ('inmot', '2026-07-30', 0, 'Ransomware.live · Listado de reivindicaciones en Ecuador (Qilin · Indian Motos Inmot)', 'https://www.ransomware.live/country/ECU'),

  ('asisken', '2026-07-04', 0, 'Ransomware.live · Listado de reivindicaciones en Ecuador (Wallstreet · Asisken)', 'https://www.ransomware.live/country/ECU');
