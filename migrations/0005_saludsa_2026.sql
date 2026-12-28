-- Saludsa (Saludsa Sistema de Medicina Prepagada del Ecuador S.A.):
-- Brecha confirmada oficialmente el 24 de diciembre de 2026 (detectada el 20 de diciembre de 2026)
-- y antecedente reivindicado por Akira en febrero de 2025.

INSERT INTO empresas (id, nombre, sector, gran_empresa, publica, participacion_publica, privacidad) VALUES
  ('saludsa', 'Saludsa', 'Salud', 1, NULL, NULL, 'https://www.saludsa.com/notificacion');

-- 27. Saludsa (20 de diciembre de 2026 — brecha confirmada oficialmente bajo LOPDP)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'saludsa',
  '2026-12-20',
  'Muy alto',
  'confirmado',
  '182.000 registros de pago, 225.000 archivos y datos médicos sensibles (incluidos menores)',
  'Saludsa confirma extracción no autorizada de datos médicos, tarjetas y 225.000 archivos',
  'El 24 de diciembre de 2026 Saludsa Sistema de Medicina Prepagada del Ecuador S.A. publicó una notificación oficial en saludsa.com/notificacion confirmando que el 20 de diciembre de 2026 identificó una vulneración de confidencialidad derivada de la extracción no autorizada de información por parte de un ciberdelincuente que aprovechó una vulnerabilidad en sus sistemas. El incidente afecta a aproximadamente 182.000 registros de pago del aplicativo Saludsa Pay y 225.000 archivos vinculados a órdenes de atención y solicitudes de autorización de clientes, exclientes, beneficiarios (mayores y menores de edad) y prestadores médicos.',
  'Nombres completos, números de identificación (cédula), correos electrónicos, región, número de contrato y plan; en prestadores médicos además RUC, especialidad, firma, sello y teléfono; números de tarjetas de crédito (en su mayoría parcialmente ocultos, sin código CVV2 ni fecha de vencimiento según la empresa); y datos sensibles de salud contenidos en órdenes de atención y solicitudes de autorización de titulares y beneficiarios, incluidos menores de edad.',
  'Saludsa informó que bloqueó los accesos no autorizados al detectar el incidente, restringió temporalmente su sistema de documentos, suspendió momentáneamente el aplicativo de cobro Saludsa Pay, notificó a clientes y publicó el aviso oficial en su portada. La empresa señaló que el proceso de notificación ante la Superintendencia de Protección de Datos Personales (SPDP) y las acciones legales correspondientes se encuentran en curso, habilitando el correo infodatos@saludsa.com.ec.',
  'Si eres cliente, excliente, beneficiario o prestador médico de Saludsa, extrema precaución ante llamadas, correos o mensajes de WhatsApp que mencionen reembolsos, autorizaciones médicas o pagos pendientes: Saludsa recuerda que no solicita claves ni códigos por estos medios. Revisa los consumos de la tarjeta usada en Saludsa Pay, ingresa siempre escribiendo manualmente https://www.saludsa.com y ejerce tus derechos de información o reclamo ante infodatos@saludsa.com.ec o la SPDP.',
  '2026-12-28',
  NULL,
  'salud,tarjeta,dni,contacto',
  '2026-12-20',
  '2026-12-20',
  '2026-12-24',
  NULL,
  0
);

-- 28. Saludsa (4 de febrero de 2025 — reivindicación previa de Akira en Ransomware.live)
INSERT INTO brechas (empresa, fecha, riesgo, verificacion, resumen, titulo, hechos, datos, respuesta, consejo, revision, revisar, expuestos, incidente, deteccion, aviso, origen, proveedor_anonimo) VALUES (
  'saludsa',
  '2025-02-04',
  'Alto',
  'reivindicado',
  'Reivindicación previa de ransomware (Akira) en 2025 sin confirmación oficial',
  'Saludsa (saludsa.com.ec) listada por el grupo de ransomware Akira en febrero de 2025',
  'El 4 de febrero de 2025 los monitores públicos Ransomware.live y Breachsense registraron la inclusión del dominio saludsa.com.ec en el sitio de filtraciones del grupo de ransomware Akira. En ese episodio no constó un comunicado público oficial de la empresa detallando el alcance.',
  'Sin confirmar oficialmente para el incidente de febrero de 2025. Reportes de investigadores ecuatorianos en 2026 mencionaron la circulación de registros médicos atribuidos a la aseguradora, sin confirmación institucional de vínculo directo.',
  'No consta comunicado oficial específico sobre la inclusión de febrero de 2025 en el portal de Akira. Se conserva como antecedente separado de la brecha confirmada de diciembre de 2026.',
  'Aplica las mismas medidas preventivas frente a suplantación médica y fraudes telefónicos recomendadas para el incidente confirmado de diciembre de 2026.',
  '2026-12-28',
  '2027-02-01',
  'salud,dni,contacto',
  NULL,
  '2025-02-04',
  '2025-02-04',
  NULL,
  0
);

-- Fuentes públicas verificadas
INSERT INTO fuentes (empresa, fecha, orden, titulo, url) VALUES
  ('saludsa', '2026-12-20', 0, 'Saludsa · Notificación oficial sobre acceso no autorizado a datos personales (24 dic 2026)', 'https://www.saludsa.com/notificacion'),
  ('saludsa', '2026-12-20', 1, 'Saludsa · Aviso público en portada de saludsa.com', 'https://www.saludsa.com/'),

  ('saludsa', '2025-02-04', 0, 'Ransomware.live · Reivindicación de Akira sobre saludsa.com.ec (febrero 2025)', 'https://www.ransomware.live/id/c2FsdWRzYS5jb20uZWNAYWtpcmE'),
  ('saludsa', '2025-02-04', 1, 'Breachsense · Registro de reivindicación sobre Saludsa (febrero 2025)', 'https://www.breachsense.com/breaches/saludsa-data-breach/');
