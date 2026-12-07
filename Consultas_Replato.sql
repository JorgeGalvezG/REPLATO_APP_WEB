-- CONSULTAS

-- 1. Stock disponible por detalle de donación

SELECT dd.id AS detalle_donacion_id,
       a.nombre AS alimento,
       u.codigo AS unidad,
       dd.cantidad - NVL(SUM(CASE WHEN s.estado IN ('PENDIENTE', 'ACEPTADA') THEN ds.cantidad ELSE 0 END), 0) AS disponible
FROM DETALLE_DONACION dd
JOIN DONACION d ON d.id = dd.donacion_id
JOIN ALIMENTO a ON a.id = dd.alimento_id
JOIN UNIDAD u ON u.id = dd.unidad_id
LEFT JOIN DETALLE_SOLICITUD ds ON ds.detalle_donacion_id = dd.id
LEFT JOIN SOLICITUD s ON s.id = ds.solicitud_id
WHERE d.estado = 'PUBLICADA'
GROUP BY dd.id, a.nombre, u.codigo, dd.cantidad
HAVING (dd.cantidad - NVL(SUM(CASE WHEN s.estado IN ('PENDIENTE', 'ACEPTADA') THEN ds.cantidad ELSE 0 END), 0)) > 0
ORDER BY dd.id;

-- 2. Solicitudes y entregas completadas por organización

SELECT org.nombre AS organizacion,
       COUNT(DISTINCT s.id) AS total_solicitudes,
       COUNT(DISTINCT CASE WHEN s.estado = 'ACEPTADA' THEN s.id END) AS aceptadas,
       COUNT(DISTINCT CASE WHEN ent.situacion_entrega = 'COMPLETADO' THEN ent.id END) AS completadas
FROM ORGANIZACION org
LEFT JOIN SOLICITUD s ON s.organizacion_id = org.id
LEFT JOIN ENTREGA ent ON ent.solicitud_id = s.id
GROUP BY org.id, org.nombre
ORDER BY completadas DESC, org.nombre;

-- 3. Calificación promedio e incidencias por usuario

SELECT u.correo,
       u.rol,
       ROUND(AVG(c.puntaje), 2) AS promedio_puntaje,
       COUNT(DISTINCT inc.id) AS incidencias_reportadas
FROM USUARIO u
LEFT JOIN CALIFICACION c ON c.evaluado_id = u.id
LEFT JOIN INCIDENCIA inc ON inc.usuario_reporta_id = u.id
GROUP BY u.id, u.correo, u.rol
HAVING COUNT(c.id) > 0 OR COUNT(inc.id) > 0
ORDER BY promedio_puntaje ASC NULLS LAST;

-- 4. Alimentos POR_CADUCAR con días restantes y demanda

SELECT a.nombre AS alimento,
       dd.fecha_vencimiento,
       (dd.fecha_vencimiento - TRUNC(SYSDATE)) AS dias_restantes,
       NVL(SUM(ds.cantidad), 0) AS solicitado
FROM DETALLE_DONACION dd
JOIN ALIMENTO a ON a.id = dd.alimento_id
LEFT JOIN DETALLE_SOLICITUD ds ON ds.detalle_donacion_id = dd.id
LEFT JOIN SOLICITUD s ON s.id = ds.solicitud_id AND s.estado IN ('PENDIENTE', 'ACEPTADA')
WHERE dd.tipo_conservacion = 'POR_CADUCAR'
GROUP BY dd.id, a.nombre, dd.fecha_vencimiento
ORDER BY dd.fecha_vencimiento ASC;

-- VISTAS

-- Vista 1

CREATE OR REPLACE VIEW VW_DISPONIBILIDAD_DONACIONES AS
SELECT dd.id AS detalle_donacion_id,
       d.estado AS estado_donacion,
       dist.nombre AS distrito,
       a.nombre AS alimento,
       u.codigo AS unidad,
       dd.cantidad - NVL(SUM(CASE WHEN s.estado IN ('PENDIENTE', 'ACEPTADA') THEN ds.cantidad ELSE 0 END), 0) AS disponible
FROM DETALLE_DONACION dd
JOIN DONACION d ON d.id = dd.donacion_id
JOIN DISTRITO dist ON dist.id = d.distrito_id
JOIN ALIMENTO a ON a.id = dd.alimento_id
JOIN UNIDAD u ON u.id = dd.unidad_id
LEFT JOIN DETALLE_SOLICITUD ds ON ds.detalle_donacion_id = dd.id
LEFT JOIN SOLICITUD s ON s.id = ds.solicitud_id
GROUP BY dd.id, d.estado, dist.nombre, a.nombre, u.codigo, dd.cantidad;

-- Vista 2

CREATE OR REPLACE VIEW VW_RESUMEN_SOLICITUDES_ENTREGAS AS
SELECT s.id AS solicitud_id,
       org.nombre AS organizacion,
       s.estado AS estado_solicitud,
       NVL(SUM(ds.cantidad), 0) AS cantidad_solicitada,
       ent.situacion_entrega
FROM SOLICITUD s
JOIN ORGANIZACION org ON org.id = s.organizacion_id
LEFT JOIN DETALLE_SOLICITUD ds ON ds.solicitud_id = s.id
LEFT JOIN ENTREGA ent ON ent.solicitud_id = s.id
GROUP BY s.id, org.nombre, s.estado, ent.situacion_entrega;