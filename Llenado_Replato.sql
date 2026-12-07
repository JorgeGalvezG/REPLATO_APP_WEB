-- ============================================================================
-- SCRIPT DETERMINISTA DE POBLACIÓN 
-- ============================================================================
SET SERVEROUTPUT ON;

-- ----------------------------------------------------------------------------
-- 1. DISTRITO (32 distritos de Lima)
-- ----------------------------------------------------------------------------
MERGE INTO DISTRITO dest
USING (
    SELECT '150101' AS ubigeo, 'Lima Cercado' AS nombre FROM DUAL UNION ALL
    SELECT '150102', 'Ancón' FROM DUAL UNION ALL
    SELECT '150103', 'Ate' FROM DUAL UNION ALL
    SELECT '150104', 'Barranco' FROM DUAL UNION ALL
    SELECT '150105', 'Breña' FROM DUAL UNION ALL
    SELECT '150106', 'Carabayllo' FROM DUAL UNION ALL
    SELECT '150107', 'Chaclacayo' FROM DUAL UNION ALL
    SELECT '150108', 'Chorrillos' FROM DUAL UNION ALL
    SELECT '150109', 'Cieneguilla' FROM DUAL UNION ALL
    SELECT '150110', 'Comas' FROM DUAL UNION ALL
    SELECT '150111', 'El Agustino' FROM DUAL UNION ALL
    SELECT '150112', 'Independencia' FROM DUAL UNION ALL
    SELECT '150113', 'Jesús María' FROM DUAL UNION ALL
    SELECT '150114', 'La Molina' FROM DUAL UNION ALL
    SELECT '150115', 'La Victoria' FROM DUAL UNION ALL
    SELECT '150116', 'Lince' FROM DUAL UNION ALL
    SELECT '150117', 'Los Olivos' FROM DUAL UNION ALL
    SELECT '150118', 'Lurigancho' FROM DUAL UNION ALL
    SELECT '150119', 'Lurín' FROM DUAL UNION ALL
    SELECT '150120', 'Magdalena del Mar' FROM DUAL UNION ALL
    SELECT '150121', 'Miraflores' FROM DUAL UNION ALL
    SELECT '150122', 'Pachacámac' FROM DUAL UNION ALL
    SELECT '150123', 'Pucusana' FROM DUAL UNION ALL
    SELECT '150124', 'Pueblo Libre' FROM DUAL UNION ALL
    SELECT '150125', 'Puente Piedra' FROM DUAL UNION ALL
    SELECT '150126', 'Rímac' FROM DUAL UNION ALL
    SELECT '150127', 'San Borja' FROM DUAL UNION ALL
    SELECT '150128', 'San Isidro' FROM DUAL UNION ALL
    SELECT '150129', 'San Juan de Lurigancho' FROM DUAL UNION ALL
    SELECT '150130', 'San Juan de Miraflores' FROM DUAL UNION ALL
    SELECT '150131', 'San Luis' FROM DUAL UNION ALL
    SELECT '150132', 'San Martín de Porres' FROM DUAL
) src
ON (dest.nombre = src.nombre)
WHEN NOT MATCHED THEN
    INSERT (nombre, ubigeo, provincia, departamento)
    VALUES (src.nombre, src.ubigeo, 'Lima', 'Lima');

-- ----------------------------------------------------------------------------
-- 2. CATÁLOGOS DE ACTORES, ALIMENTOS E INCIDENCIAS
-- ----------------------------------------------------------------------------
MERGE INTO TIPO_DONANTE dest
USING (
    SELECT 'Supermercado' AS nombre FROM DUAL UNION ALL
    SELECT 'Minimarket' FROM DUAL UNION ALL
    SELECT 'Restaurante' FROM DUAL UNION ALL
    SELECT 'Panadería y Pastelería' FROM DUAL UNION ALL
    SELECT 'Productor Agrícola' FROM DUAL UNION ALL
    SELECT 'Mercado Mayorista' FROM DUAL UNION ALL
    SELECT 'Industria Alimentaria' FROM DUAL UNION ALL
    SELECT 'Distribuidora de Alimentos' FROM DUAL UNION ALL
    SELECT 'Catering y Eventos' FROM DUAL UNION ALL
    SELECT 'Persona Natural' FROM DUAL
) src
ON (dest.nombre = src.nombre)
WHEN NOT MATCHED THEN
    INSERT (nombre) VALUES (src.nombre);

MERGE INTO TIPO_ORGANIZACION dest
USING (
    SELECT 'Comedor Popular' AS nombre FROM DUAL UNION ALL
    SELECT 'Olla Común' FROM DUAL UNION ALL
    SELECT 'Albergue Infantil' FROM DUAL UNION ALL
    SELECT 'Casa de Reposo' FROM DUAL UNION ALL
    SELECT 'Parroquia Solidaria' FROM DUAL UNION ALL
    SELECT 'Banco de Alimentos Local' FROM DUAL UNION ALL
    SELECT 'Asociación Vecinal' FROM DUAL UNION ALL
    SELECT 'Refugio Temporal' FROM DUAL
) src
ON (dest.nombre = src.nombre)
WHEN NOT MATCHED THEN
    INSERT (nombre) VALUES (src.nombre);

MERGE INTO TIPO_ALIMENTO dest
USING (
    SELECT 'Tubérculos y Hortalizas' AS nombre FROM DUAL UNION ALL
    SELECT 'Frutas Frescas' FROM DUAL UNION ALL
    SELECT 'Lácteos y Huevos' FROM DUAL UNION ALL
    SELECT 'Panadería y Pastelería' FROM DUAL UNION ALL
    SELECT 'Carnes, Aves y Pescados' FROM DUAL UNION ALL
    SELECT 'Menestras, Arroz y Cereales' FROM DUAL UNION ALL
    SELECT 'Abarrotes y Conservas' FROM DUAL UNION ALL
    SELECT 'Comidas Preparadas' FROM DUAL UNION ALL
    SELECT 'Bebidas y Jugos' FROM DUAL
) src
ON (dest.nombre = src.nombre)
WHEN NOT MATCHED THEN
    INSERT (nombre) VALUES (src.nombre);

MERGE INTO TIPO_INCIDENCIA dest
USING (
    SELECT 'Demora en el punto de recojo' AS nombre FROM DUAL UNION ALL
    SELECT 'Cadena de frío comprometida' FROM DUAL UNION ALL
    SELECT 'Cantidad menor a la publicada' FROM DUAL UNION ALL
    SELECT 'Dirección o contacto inubicable' FROM DUAL UNION ALL
    SELECT 'Empaque dañado durante traslado' FROM DUAL UNION ALL
    SELECT 'Producto próximo a vencer sin aviso' FROM DUAL UNION ALL
    SELECT 'Falla mecánica del vehículo' FROM DUAL UNION ALL
    SELECT 'Reprogramación por tráfico intenso' FROM DUAL
) src
ON (dest.nombre = src.nombre)
WHEN NOT MATCHED THEN
    INSERT (nombre) VALUES (src.nombre);

-- ----------------------------------------------------------------------------
-- 3. ALIMENTO (41 alimentos reales, sin números, en su categoría)
-- ----------------------------------------------------------------------------
MERGE INTO ALIMENTO dest
USING (
    SELECT ta.id AS categoria_id, x.nombre, x.refrigeracion
    FROM (
        SELECT 'Tubérculos y Hortalizas' AS cat, 'Papa Yungay' AS nombre, 0 AS refrigeracion FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Papa Canchan', 0 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Camote Amarillo', 0 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Tomate Italiano', 0 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Zanahoria', 0 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Cebolla Roja', 0 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Zapallo Macre', 0 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Lechuga Americana', 1 FROM DUAL UNION ALL
        SELECT 'Tubérculos y Hortalizas', 'Brócoli Fresco', 1 FROM DUAL UNION ALL
        SELECT 'Frutas Frescas', 'Plátano de Seda', 0 FROM DUAL UNION ALL
        SELECT 'Frutas Frescas', 'Manzana Delicia', 0 FROM DUAL UNION ALL
        SELECT 'Frutas Frescas', 'Naranja de Jugo', 0 FROM DUAL UNION ALL
        SELECT 'Frutas Frescas', 'Mandarina', 0 FROM DUAL UNION ALL
        SELECT 'Frutas Frescas', 'Papaya', 0 FROM DUAL UNION ALL
        SELECT 'Frutas Frescas', 'Piña Golden', 0 FROM DUAL UNION ALL
        SELECT 'Lácteos y Huevos', 'Leche Fresca Entera', 1 FROM DUAL UNION ALL
        SELECT 'Lácteos y Huevos', 'Leche Evaporada', 0 FROM DUAL UNION ALL
        SELECT 'Lácteos y Huevos', 'Queso Fresco', 1 FROM DUAL UNION ALL
        SELECT 'Lácteos y Huevos', 'Yogurt Natural', 1 FROM DUAL UNION ALL
        SELECT 'Lácteos y Huevos', 'Huevos Pardos', 0 FROM DUAL UNION ALL
        SELECT 'Panadería y Pastelería', 'Pan Francés', 0 FROM DUAL UNION ALL
        SELECT 'Panadería y Pastelería', 'Pan de Molde Integral', 0 FROM DUAL UNION ALL
        SELECT 'Panadería y Pastelería', 'Pan Ciabatta', 0 FROM DUAL UNION ALL
        SELECT 'Panadería y Pastelería', 'Bizcocho de Vainilla', 0 FROM DUAL UNION ALL
        SELECT 'Carnes, Aves y Pescados', 'Pollo Entero Fresco', 1 FROM DUAL UNION ALL
        SELECT 'Carnes, Aves y Pescados', 'Pechuga de Pollo', 1 FROM DUAL UNION ALL
        SELECT 'Carnes, Aves y Pescados', 'Filete de Bonito', 1 FROM DUAL UNION ALL
        SELECT 'Carnes, Aves y Pescados', 'Carne Molida de Res', 1 FROM DUAL UNION ALL
        SELECT 'Menestras, Arroz y Cereales', 'Arroz Superior', 0 FROM DUAL UNION ALL
        SELECT 'Menestras, Arroz y Cereales', 'Lenteja Bebé', 0 FROM DUAL UNION ALL
        SELECT 'Menestras, Arroz y Cereales', 'Frijol Canario', 0 FROM DUAL UNION ALL
        SELECT 'Menestras, Arroz y Cereales', 'Avena en Hojuelas', 0 FROM DUAL UNION ALL
        SELECT 'Menestras, Arroz y Cereales', 'Fideos Tallarín', 0 FROM DUAL UNION ALL
        SELECT 'Abarrotes y Conservas', 'Conserva de Atún', 0 FROM DUAL UNION ALL
        SELECT 'Abarrotes y Conservas', 'Aceite Vegetal', 0 FROM DUAL UNION ALL
        SELECT 'Abarrotes y Conservas', 'Azúcar Rubia', 0 FROM DUAL UNION ALL
        SELECT 'Comidas Preparadas', 'Menú del Día (Arroz con Pollo)', 1 FROM DUAL UNION ALL
        SELECT 'Comidas Preparadas', 'Guiso de Lentejas con Arroz', 1 FROM DUAL UNION ALL
        SELECT 'Comidas Preparadas', 'Sopa Criolla', 1 FROM DUAL UNION ALL
        SELECT 'Bebidas y Jugos', 'Refresco de Maracuyá', 1 FROM DUAL UNION ALL
        SELECT 'Bebidas y Jugos', 'Chicha Morada Natural', 1 FROM DUAL
    ) x
    JOIN TIPO_ALIMENTO ta ON ta.nombre = x.cat
) src
ON (dest.categoria_id = src.categoria_id AND dest.nombre = src.nombre)
WHEN NOT MATCHED THEN
    INSERT (categoria_id, nombre, refrigeracion)
    VALUES (src.categoria_id, src.nombre, src.refrigeracion);

-- ----------------------------------------------------------------------------
-- 4. USUARIO (80 registros deterministas: 5 ADMIN, 37 DONANTE, 38 ORGANIZACION)
-- ----------------------------------------------------------------------------
DECLARE
    v_rol   VARCHAR2(20);
    v_est   VARCHAR2(15);
    v_pref  VARCHAR2(40);
    v_dom   VARCHAR2(40);
    v_mail  VARCHAR2(180);
    v_base  TIMESTAMP WITH LOCAL TIME ZONE := TIMESTAMP '2026-11-15 10:00:00 -05:00';
BEGIN
    FOR i IN 1..80 LOOP
        IF i <= 5 THEN
            v_rol := 'ADMIN';
        ELSIF i <= 42 THEN
            v_rol := 'DONANTE';
        ELSE
            v_rol := 'ORGANIZACION';
        END IF;

        v_est := CASE
            WHEN MOD(i * 7, 17) = 0 THEN 'SUSPENDIDO'
            WHEN MOD(i * 11, 23) = 0 THEN 'INACTIVO'
            ELSE 'ACTIVO'
        END;

        v_pref := CASE MOD(i * 7 - 1, 15) + 1
            WHEN 1 THEN 'contacto' WHEN 2 THEN 'logistica' WHEN 3 THEN 'donaciones'
            WHEN 4 THEN 'coordinacion' WHEN 5 THEN 'acopio' WHEN 6 THEN 'operaciones'
            WHEN 7 THEN 'recepcion' WHEN 8 THEN 'almacen' WHEN 9 THEN 'comunidad'
            WHEN 10 THEN 'abastos' WHEN 11 THEN 'gestion' WHEN 12 THEN 'enlace'
            WHEN 13 THEN 'solidaridad' WHEN 14 THEN 'despensa' ELSE 'red'
        END;

        v_dom := CASE MOD(i * 3 - 1, 5) + 1
            WHEN 1 THEN 'replato.pe'
            WHEN 2 THEN 'alimentoslima.pe'
            WHEN 3 THEN 'comedorperu.org'
            WHEN 4 THEN 'mercadosolidario.pe'
            ELSE 'redvecinal.org'
        END;

        v_mail := v_pref || '.' || LOWER(SUBSTR(v_rol, 1, 3)) || LPAD(i, 2, '0') || '@' || v_dom;

        BEGIN
            INSERT INTO USUARIO (correo, password_hash, rol, estado, fecha_registro)
            VALUES (
                v_mail,
                '$2b$12$replatoSeedHash' || LPAD(i * 7919, 34, '0'),
                v_rol,
                v_est,
                v_base - (420 - MOD(i * 13, 390)) + NUMTODSINTERVAL(MOD(i * 5, 23), 'HOUR')
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 5. DONANTE (37 registros deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_tdon t_ids;
    v_dist t_ids;
    n_tdon PLS_INTEGER := 0;
    n_dist PLS_INTEGER := 0;

    v_tdoc_dni NUMBER;
    v_tdoc_ruc NUMBER;
    v_idx      PLS_INTEGER := 0;
    v_nom      VARCHAR2(140);
    v_calle    VARCHAR2(100);
    v_ref      VARCHAR2(120);
    v_hor      VARCHAR2(80);
    v_es_ruc   BOOLEAN;
    v_lat      NUMBER(10,7);
    v_lon      NUMBER(10,7);
BEGIN
    SELECT id INTO v_tdoc_dni FROM TIPO_DOCUMENTO WHERE nombre = 'DNI';
    SELECT id INTO v_tdoc_ruc FROM TIPO_DOCUMENTO WHERE nombre = 'RUC';

    FOR r IN (SELECT id FROM TIPO_DONANTE ORDER BY id) LOOP
        n_tdon := n_tdon + 1;
        v_tdon(n_tdon) := r.id;
    END LOOP;

    FOR r IN (SELECT id FROM DISTRITO ORDER BY id) LOOP
        n_dist := n_dist + 1;
        v_dist(n_dist) := r.id;
    END LOOP;

    FOR u IN (SELECT id FROM USUARIO WHERE rol = 'DONANTE' ORDER BY id) LOOP
        v_idx := v_idx + 1;
        EXIT WHEN v_idx > 37;

        v_nom := CASE v_idx
            WHEN 1 THEN 'Supermercados El Trébol' WHEN 2 THEN 'Panadería San Martín'
            WHEN 3 THEN 'Restaurante La Casona' WHEN 4 THEN 'Agrícola Valle Verde'
            WHEN 5 THEN 'Minimarket Don Pepe' WHEN 6 THEN 'Frutería Santa Rosa'
            WHEN 7 THEN 'Distribuidora Los Andes' WHEN 8 THEN 'Pastelería Dulce Hogar'
            WHEN 9 THEN 'Mercado Productores Sur' WHEN 10 THEN 'Avícola San Fernando Norte'
            WHEN 11 THEN 'Restaurante Sabor Criollo' WHEN 12 THEN 'Almacenes Lima Centro'
            WHEN 13 THEN 'Panificadora La Espiga' WHEN 14 THEN 'Huerto Orgánico Pachacámac'
            WHEN 15 THEN 'Bodega Mayorista El Sol' WHEN 16 THEN 'Catering Sabores del Perú'
            WHEN 17 THEN 'Supermercado La Canasta' WHEN 18 THEN 'Lácteos del Valle'
            WHEN 19 THEN 'Comercializadora Santa Anita' WHEN 20 THEN 'Restaurante El Buen Gusto'
            WHEN 21 THEN 'Panadería La Baguette' WHEN 22 THEN 'Agrícola Lurín Fresco'
            WHEN 23 THEN 'Minimarket La Esquina' WHEN 24 THEN 'Distribuidora Pacífico'
            WHEN 25 THEN 'Restaurante Mar y Tierra' WHEN 26 THEN 'Pastelería Finas Delicias'
            WHEN 27 THEN 'Mercado Central Abastos' WHEN 28 THEN 'Avícola La Granja'
            WHEN 29 THEN 'Frutas y Verduras Selectas' WHEN 30 THEN 'Catering Ejecutivo Lima'
            WHEN 31 THEN 'Supermercado Económico' WHEN 32 THEN 'Panadería Artesanal Miraflores'
            WHEN 33 THEN 'Agroindustrias Costeñas' WHEN 34 THEN 'Restaurante El Fogón'
            WHEN 35 THEN 'Minimarket San Borja' WHEN 36 THEN 'Distribuidora Nutrir'
            ELSE 'Alimentos Frescos del Sur'
        END;

        v_calle := CASE MOD(v_idx * 5 - 1, 12) + 1
            WHEN 1 THEN 'Av. Javier Prado Este' WHEN 2 THEN 'Av. Arequipa'
            WHEN 3 THEN 'Av. Brasil' WHEN 4 THEN 'Av. Universitaria'
            WHEN 5 THEN 'Jr. de la Unión' WHEN 6 THEN 'Av. Benavides'
            WHEN 7 THEN 'Av. La Marina' WHEN 8 THEN 'Av. Aviación'
            WHEN 9 THEN 'Av. Los Próceres' WHEN 10 THEN 'Av. Tupac Amaru'
            WHEN 11 THEN 'Av. Angamos Este' ELSE 'Av. Colonial'
        END;

        v_ref := CASE MOD(v_idx * 3 - 1, 6) + 1
            WHEN 1 THEN 'Frente al parque municipal'
            WHEN 2 THEN 'A dos cuadras del mercado central'
            WHEN 3 THEN 'Al costado de la posta médica'
            WHEN 4 THEN 'Esquina con paradero principal'
            WHEN 5 THEN 'Puerta de carga lateral'
            ELSE 'Frente a la plaza principal'
        END;

        v_hor := CASE MOD(v_idx * 3 - 1, 4) + 1
            WHEN 1 THEN 'Lun-Vie 08:00-18:00'
            WHEN 2 THEN 'Lun-Sáb 07:00-20:00'
            WHEN 3 THEN 'Todos los días 09:00-17:00'
            ELSE 'Mar-Dom 10:00-19:00'
        END;

        v_es_ruc := (MOD(v_idx, 3) <> 0);

        IF MOD(v_idx, 7) = 0 THEN
            v_lat := NULL;
            v_lon := NULL;
        ELSE
            v_lat := ROUND(-12.22 + (MOD(v_idx * 11, 35) * 0.01), 7);
            v_lon := ROUND(-77.14 + (MOD(v_idx * 7, 24) * 0.01), 7);
        END IF;

        BEGIN
            INSERT INTO DONANTE (
                usuario_id, tipo_donante_id, tipo_documento_id, nro_documento,
                nombre, razon_social, distrito_id, direccion, referencia_ubicacion,
                latitud, longitud, telefono, horario_atencion, estado
            ) VALUES (
                u.id,
                v_tdon(MOD(v_idx * 5 - 1, n_tdon) + 1),
                CASE WHEN v_es_ruc THEN v_tdoc_ruc ELSE v_tdoc_dni END,
                CASE WHEN v_es_ruc
                     THEN TO_CHAR(20510000000 + v_idx * 137)
                     ELSE TO_CHAR(41000000 + v_idx * 1013)
                END,
                v_nom,
                CASE WHEN v_es_ruc THEN v_nom || ' S.A.C.' ELSE NULL END,
                v_dist(MOD(v_idx * 7 - 1, n_dist) + 1),
                v_calle || ' ' || (200 + MOD(v_idx * 197, 4200)),
                v_ref,
                v_lat,
                v_lon,
                '9' || LPAD(TO_CHAR(81000000 + v_idx * 3719), 8, '0'),
                v_hor,
                CASE WHEN MOD(v_idx, 9) = 0 THEN 'SUSPENDIDO' ELSE 'ACTIVO' END
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 6. ORGANIZACION (38 registros deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_torg t_ids;
    v_dist t_ids;
    n_torg PLS_INTEGER := 0;
    n_dist PLS_INTEGER := 0;

    v_idx   PLS_INTEGER := 0;
    v_org   VARCHAR2(140);
    v_calle VARCHAR2(100);
    v_ref   VARCHAR2(120);
    v_lat   NUMBER(10,7);
    v_lon   NUMBER(10,7);
BEGIN
    FOR r IN (SELECT id FROM TIPO_ORGANIZACION ORDER BY id) LOOP
        n_torg := n_torg + 1;
        v_torg(n_torg) := r.id;
    END LOOP;

    FOR r IN (SELECT id FROM DISTRITO ORDER BY id) LOOP
        n_dist := n_dist + 1;
        v_dist(n_dist) := r.id;
    END LOOP;

    FOR u IN (SELECT id FROM USUARIO WHERE rol = 'ORGANIZACION' ORDER BY id) LOOP
        v_idx := v_idx + 1;
        EXIT WHEN v_idx > 38;

        v_org := CASE v_idx
            WHEN 1 THEN 'Comedor Popular Virgen del Carmen' WHEN 2 THEN 'Olla Común Semillas de Esperanza'
            WHEN 3 THEN 'Albergue Infantil Rayito de Sol' WHEN 4 THEN 'Casa de Reposo Remanso de Paz'
            WHEN 5 THEN 'Parroquia Solidaria San José' WHEN 6 THEN 'Banco Comunitario Norte Chico'
            WHEN 7 THEN 'Asociación Vecinal Vista Alegre' WHEN 8 THEN 'Comedor Popular Luz y Vida'
            WHEN 9 THEN 'Olla Común Manos Unidas' WHEN 10 THEN 'Refugio Temporal Hogar Seguro'
            WHEN 11 THEN 'Albergue Infantil Nuevo Amanecer' WHEN 12 THEN 'Casa de Reposo Jardines del Sur'
            WHEN 13 THEN 'Comedor Popular Corazón de Jesús' WHEN 14 THEN 'Olla Común El Progreso'
            WHEN 15 THEN 'Parroquia Solidaria Santa Clara' WHEN 16 THEN 'Asociación Vecinal Los Laureles'
            WHEN 17 THEN 'Comedor Popular Unión Fraternal' WHEN 18 THEN 'Olla Común Lazos Solidarios'
            WHEN 19 THEN 'Albergue Infantil Sembrando Futuro' WHEN 20 THEN 'Casa de Reposo Otoño Feliz'
            WHEN 21 THEN 'Banco Comunitario Villa del Sur' WHEN 22 THEN 'Comedor Popular Estrella de Belén'
            WHEN 23 THEN 'Olla Común La Cantuta' WHEN 24 THEN 'Refugio Temporal Puerta Abierta'
            WHEN 25 THEN 'Comedor Popular Santa Isabel' WHEN 26 THEN 'Olla Común Cumbres de Lima'
            WHEN 27 THEN 'Parroquia Solidaria Cristo Rey' WHEN 28 THEN 'Asociación Vecinal El Mirador'
            WHEN 29 THEN 'Comedor Popular Solidaridad Total' WHEN 30 THEN 'Olla Común Alto Perú'
            WHEN 31 THEN 'Albergue Infantil Paso a Paso' WHEN 32 THEN 'Casa de Reposo Hogar Dorado'
            WHEN 33 THEN 'Comedor Popular San Francisco' WHEN 34 THEN 'Olla Común Brisas del Valle'
            WHEN 35 THEN 'Banco Comunitario Lima Este' WHEN 36 THEN 'Comedor Popular Flor de Amancaes'
            WHEN 37 THEN 'Olla Común Nueva Generación' ELSE 'Refugio Temporal Casa de Todos'
        END;

        v_calle := CASE MOD(v_idx * 7 - 1, 12) + 1
            WHEN 1 THEN 'Jr. Solidaridad' WHEN 2 THEN 'Av. Pachacútec'
            WHEN 3 THEN 'Av. Canto Grande' WHEN 4 THEN 'Av. Próceres de la Independencia'
            WHEN 5 THEN 'Jr. Amazonas' WHEN 6 THEN 'Av. Gerardo Unger'
            WHEN 7 THEN 'Av. Separadora Industrial' WHEN 8 THEN 'Jr. Huallaga'
            WHEN 9 THEN 'Av. Defensores del Morro' WHEN 10 THEN 'Jr. Ancash'
            WHEN 11 THEN 'Av. Abancay' ELSE 'Av. Nicolás Ayllón'
        END;

        v_ref := CASE MOD(v_idx * 5 - 1, 6) + 1
            WHEN 1 THEN 'Cerca de la loza deportiva'
            WHEN 2 THEN 'Detrás del colegio parroquial'
            WHEN 3 THEN 'Frente al local comunal'
            WHEN 4 THEN 'A media cuadra del parque infantil'
            WHEN 5 THEN 'Subiendo la escalera principal'
            ELSE 'Al lado del centro de salud'
        END;

        IF MOD(v_idx, 8) = 0 THEN
            v_lat := NULL;
            v_lon := NULL;
        ELSE
            v_lat := ROUND(-12.22 + (MOD(v_idx * 13, 35) * 0.01), 7);
            v_lon := ROUND(-77.14 + (MOD(v_idx * 9, 24) * 0.01), 7);
        END IF;

        BEGIN
            INSERT INTO ORGANIZACION (
                usuario_id, tipo_organizacion_id, ruc, razon_social, nombre,
                distrito_id, direccion, referencia_ubicacion,
                latitud, longitud, telefono, capacidad_diaria_kg, estado
            ) VALUES (
                u.id,
                v_torg(MOD(v_idx * 5 - 1, n_torg) + 1),
                TO_CHAR(20601000000 + v_idx * 211),
                v_org || ' E.I.R.L.',
                v_org,
                v_dist(MOD(v_idx * 11 - 1, n_dist) + 1),
                v_calle || ' ' || (150 + MOD(v_idx * 163, 3500)),
                v_ref,
                v_lat,
                v_lon,
                '9' || LPAD(TO_CHAR(71000000 + v_idx * 4123), 8, '0'),
                ROUND(80 + MOD(v_idx * 73, 540) + (MOD(v_idx, 4) * 12.5), 2),
                CASE
                    WHEN MOD(v_idx, 8) = 0 THEN 'PENDIENTE'
                    WHEN MOD(v_idx, 13) = 0 THEN 'RECHAZADA'
                    ELSE 'VERIFICADA'
                END
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 7. DONACION (60 donaciones deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_dons t_ids;
    v_dist t_ids;
    n_dons PLS_INTEGER := 0;
    n_dist PLS_INTEGER := 0;

    v_don_id  NUMBER;
    v_dist_id NUMBER;
    v_estado  VARCHAR2(20);
    v_nota    VARCHAR2(200);
    v_calle   VARCHAR2(100);
    v_base    TIMESTAMP WITH LOCAL TIME ZONE := TIMESTAMP '2026-11-15 10:00:00 -05:00';
    v_fpub    TIMESTAMP WITH LOCAL TIME ZONE;
BEGIN
    FOR r IN (SELECT id FROM DONANTE ORDER BY id) LOOP
        n_dons := n_dons + 1;
        v_dons(n_dons) := r.id;
    END LOOP;

    FOR r IN (SELECT id FROM DISTRITO ORDER BY id) LOOP
        n_dist := n_dist + 1;
        v_dist(n_dist) := r.id;
    END LOOP;

    FOR i IN 1..60 LOOP
        v_don_id := v_dons(MOD(i * 7 - 1, n_dons) + 1);

        IF MOD(i, 3) <> 0 THEN
            SELECT distrito_id INTO v_dist_id FROM DONANTE WHERE id = v_don_id;
        ELSE
            v_dist_id := v_dist(MOD(i * 11 - 1, n_dist) + 1);
        END IF;

        v_estado := CASE MOD(i * 7, 11)
            WHEN 0 THEN 'ENTREGADA'
            WHEN 1 THEN 'PUBLICADA'
            WHEN 2 THEN 'RESERVADA'
            WHEN 3 THEN 'PUBLICADA'
            WHEN 4 THEN 'ENTREGADA'
            WHEN 5 THEN 'BORRADOR'
            WHEN 6 THEN 'PUBLICADA'
            WHEN 7 THEN 'RESERVADA'
            WHEN 8 THEN 'VENCIDA'
            WHEN 9 THEN 'CANCELADA'
            ELSE 'PUBLICADA'
        END;

        v_nota := CASE MOD(i * 5 - 1, 6) + 1
            WHEN 1 THEN 'Excedente de jornada con empaque en buen estado'
            WHEN 2 THEN 'Lote fresco listo para recojo coordinado'
            WHEN 3 THEN 'Productos seleccionados con control de calidad previo'
            WHEN 4 THEN 'Alimentos de rotación rápida para atención inmediata'
            WHEN 5 THEN 'Surtido variado de tienda y almacén local'
            ELSE 'Donación por cierre de campaña de abastecimiento'
        END;

        v_calle := CASE MOD(i * 3 - 1, 8) + 1
            WHEN 1 THEN 'Av. Javier Prado' WHEN 2 THEN 'Av. Angamos'
            WHEN 3 THEN 'Av. Colonial' WHEN 4 THEN 'Av. Venezuela'
            WHEN 5 THEN 'Av. Próceres' WHEN 6 THEN 'Jr. Camaná'
            WHEN 7 THEN 'Av. Petit Thouars' ELSE 'Av. La Molina'
        END;

        v_fpub := v_base - (240 - MOD(i * 19, 235)) + NUMTODSINTERVAL(MOD(i * 3, 18), 'HOUR');

        INSERT INTO DONACION (
            donante_id, detalle, distrito_id, direccion_recojo,
            latitud, longitud, estado, fecha_publicacion, fecha_actualizacion
        ) VALUES (
            v_don_id,
            v_nota,
            v_dist_id,
            v_calle || ' ' || (200 + MOD(i * 211, 4100)),
            ROUND(-12.22 + (MOD(i * 13, 35) * 0.01), 7),
            ROUND(-77.14 + (MOD(i * 7, 24) * 0.01), 7),
            v_estado,
            v_fpub,
            v_fpub + NUMTODSINTERVAL(1 + MOD(i * 7, 36), 'HOUR')
        );
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 8. DETALLE_DONACION (95 líneas deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_alim t_ids;
    v_und  t_ids;
    n_alim PLS_INTEGER := 0;
    n_und  PLS_INTEGER := 0;

    v_ref_fecha DATE := DATE '2026-11-15';
    v_n_items   PLS_INTEGER;
    v_tcons     VARCHAR2(15);
    v_cant      NUMBER(12,3);
    v_peso      NUMBER(12,3);
    v_fvenc     DATE;
    v_obs       VARCHAR2(150);
    v_total     PLS_INTEGER := 0;
BEGIN
    FOR r IN (SELECT id FROM ALIMENTO ORDER BY id) LOOP
        n_alim := n_alim + 1;
        v_alim(n_alim) := r.id;
    END LOOP;

    FOR r IN (SELECT id FROM UNIDAD ORDER BY id) LOOP
        n_und := n_und + 1;
        v_und(n_und) := r.id;
    END LOOP;

    FOR d IN (SELECT id, estado, fecha_publicacion FROM DONACION ORDER BY id) LOOP
        EXIT WHEN v_total >= 95;
        v_n_items := 1 + MOD(d.id * 3, 3);

        FOR k IN 1..v_n_items LOOP
            EXIT WHEN v_total >= 95;
            v_total := v_total + 1;

            v_tcons := CASE WHEN MOD(v_total * 5, 7) < 4 THEN 'POR_CADUCAR' ELSE 'PREPARADA' END;
            v_cant  := ROUND(8 + MOD(v_total * 29, 165) + (MOD(v_total, 5) * 0.5), 3);
            v_peso  := CASE WHEN MOD(v_total, 6) = 0 THEN NULL ELSE ROUND(v_cant * (0.5 + (MOD(v_total * 7, 10) * 0.1)), 3) END;

            IF v_tcons = 'POR_CADUCAR' THEN
                IF d.estado IN ('ENTREGADA', 'VENCIDA', 'CANCELADA') THEN
                    v_fvenc := TRUNC(CAST(d.fecha_publicacion AS DATE)) + 1 + MOD(v_total * 3, 6);
                ELSE
                    v_fvenc := v_ref_fecha + 1 + MOD(v_total * 5, 14);
                END IF;
            ELSE
                v_fvenc := NULL;
            END IF;

            v_obs := CASE MOD(v_total * 3 - 1, 5) + 1
                WHEN 1 THEN 'Mantener en lugar fresco y seco'
                WHEN 2 THEN 'Requiere transporte refrigerado'
                WHEN 3 THEN 'Consumir o preparar en el día'
                WHEN 4 THEN 'Sacos y cajas selladas de origen'
                ELSE 'Coordinar recojo antes de la hora límite'
            END;

            INSERT INTO DETALLE_DONACION (
                donacion_id, alimento_id, unidad_id, tipo_conservacion,
                cantidad, peso_kg, fecha_vencimiento, observacion, hora_limite_recojo
            ) VALUES (
                d.id,
                v_alim(MOD(v_total * 11 - 1, n_alim) + 1),
                v_und(MOD(v_total * 7 - 1, n_und) + 1),
                v_tcons,
                v_cant,
                v_peso,
                v_fvenc,
                v_obs,
                d.fecha_publicacion + NUMTODSINTERVAL(6 + MOD(v_total * 5, 30), 'HOUR')
            );
        END LOOP;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 9. SOLICITUD (hasta 50 solicitudes deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_orgs t_ids;
    n_orgs PLS_INTEGER := 0;
    v_cnt  PLS_INTEGER := 0;
    v_est  VARCHAR2(15);
    v_fsol TIMESTAMP WITH LOCAL TIME ZONE;
    v_idx  PLS_INTEGER := 0;
BEGIN
    FOR r IN (SELECT id FROM ORGANIZACION WHERE estado = 'VERIFICADA' ORDER BY id) LOOP
        n_orgs := n_orgs + 1;
        v_orgs(n_orgs) := r.id;
    END LOOP;

    FOR d IN (
        SELECT id, estado, fecha_publicacion
        FROM DONACION
        WHERE estado IN ('PUBLICADA', 'RESERVADA', 'ENTREGADA')
        ORDER BY id
    ) LOOP
        EXIT WHEN v_cnt >= 50;

        FOR m IN 1..(1 + MOD(d.id, 2)) LOOP
            EXIT WHEN v_cnt >= 50;
            v_cnt := v_cnt + 1;
            v_idx := v_idx + 1;

            IF d.estado = 'ENTREGADA' THEN
                v_est := 'ACEPTADA';
            ELSE
                v_est := CASE MOD(v_idx * 5, 7)
                    WHEN 0 THEN 'ACEPTADA'
                    WHEN 1 THEN 'PENDIENTE'
                    WHEN 2 THEN 'ACEPTADA'
                    WHEN 3 THEN 'PENDIENTE'
                    WHEN 4 THEN 'RECHAZADA'
                    WHEN 5 THEN 'PENDIENTE'
                    ELSE 'CANCELADA'
                END;
            END IF;

            v_fsol := d.fecha_publicacion + NUMTODSINTERVAL(1 + MOD(v_idx * 3, 20), 'HOUR');

            BEGIN
                INSERT INTO SOLICITUD (
                    donacion_id, organizacion_id, fecha_solicitud,
                    fecha_respuesta, fecha_actualizacion, estado
                ) VALUES (
                    d.id,
                    v_orgs(MOD(v_idx * 7 - 1, n_orgs) + 1),
                    v_fsol,
                    CASE WHEN v_est IN ('ACEPTADA', 'RECHAZADA')
                         THEN v_fsol + NUMTODSINTERVAL(1 + MOD(v_idx * 2, 10), 'HOUR')
                         ELSE NULL
                    END,
                    v_fsol + NUMTODSINTERVAL(2 + MOD(v_idx * 4, 16), 'HOUR'),
                    v_est
                );
            EXCEPTION
                WHEN DUP_VAL_ON_INDEX THEN NULL;
            END;
        END LOOP;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 10. DETALLE_SOLICITUD (pedidos parciales o totales deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    v_pedida NUMBER(12,3);
    v_frac   NUMBER;
    v_seq    PLS_INTEGER := 0;
BEGIN
    FOR s IN (SELECT id, donacion_id FROM SOLICITUD ORDER BY id) LOOP
        FOR dd IN (
            SELECT id, cantidad
            FROM DETALLE_DONACION
            WHERE donacion_id = s.donacion_id
            ORDER BY id
        ) LOOP
            v_seq := v_seq + 1;
            IF MOD(v_seq, 5) <> 0 THEN
                v_frac := CASE MOD(v_seq * 3, 5)
                    WHEN 0 THEN 1.00
                    WHEN 1 THEN 0.50
                    WHEN 2 THEN 0.35
                    WHEN 3 THEN 0.65
                    ELSE 0.25
                END;
                v_pedida := GREATEST(0.500, ROUND(dd.cantidad * v_frac, 3));

                BEGIN
                    INSERT INTO DETALLE_SOLICITUD (
                        solicitud_id, donacion_id, detalle_donacion_id, cantidad
                    ) VALUES (
                        s.id,
                        s.donacion_id,
                        dd.id,
                        v_pedida
                    );
                EXCEPTION
                    WHEN DUP_VAL_ON_INDEX THEN NULL;
                END;
            END IF;
        END LOOP;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 11. VEHICULO (36 registros deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_orgs t_ids;
    v_tveh t_ids;
    n_orgs PLS_INTEGER := 0;
    n_tveh PLS_INTEGER := 0;

    v_marca  VARCHAR2(60);
    v_modelo VARCHAR2(60);
BEGIN
    FOR r IN (SELECT id FROM ORGANIZACION ORDER BY id) LOOP
        n_orgs := n_orgs + 1;
        v_orgs(n_orgs) := r.id;
    END LOOP;

    FOR r IN (SELECT id FROM TIPO_VEHICULO ORDER BY id) LOOP
        n_tveh := n_tveh + 1;
        v_tveh(n_tveh) := r.id;
    END LOOP;

    FOR i IN 1..36 LOOP
        v_marca := CASE MOD(i * 4 - 1, 7) + 1
            WHEN 1 THEN 'Toyota' WHEN 2 THEN 'Hyundai' WHEN 3 THEN 'Nissan'
            WHEN 4 THEN 'Kia' WHEN 5 THEN 'Honda' WHEN 6 THEN 'Mitsubishi'
            ELSE 'Suzuki'
        END;

        v_modelo := CASE MOD(i * 5 - 1, 7) + 1
            WHEN 1 THEN 'Hilux' WHEN 2 THEN 'H-100' WHEN 3 THEN 'NP300'
            WHEN 4 THEN 'K2700' WHEN 5 THEN 'XR-190' WHEN 6 THEN 'Canter'
            ELSE 'Carry'
        END;

        BEGIN
            INSERT INTO VEHICULO (
                organizacion_id, tipo_vehiculo_id, nro_placa,
                marca_vehiculo, modelo_vehiculo, capacidad_carga_kg
            ) VALUES (
                v_orgs(MOD(i * 5 - 1, n_orgs) + 1),
                v_tveh(MOD(i * 3 - 1, n_tveh) + 1),
                CHR(65 + MOD(i * 3, 25)) || CHR(65 + MOD(i * 7, 25)) || CHR(65 + MOD(i * 11, 25)) || '-' || LPAD(100 + MOD(i * 37, 899), 3, '0'),
                v_marca,
                v_modelo,
                ROUND(120 + MOD(i * 257, 3200) + (MOD(i, 3) * 25), 2)
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 12. ENCARGADO (36 registros deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_orgs t_ids;
    n_orgs PLS_INTEGER := 0;
    v_tdoc_dni NUMBER;

    v_nom VARCHAR2(100);
    v_ape VARCHAR2(100);
BEGIN
    SELECT id INTO v_tdoc_dni FROM TIPO_DOCUMENTO WHERE nombre = 'DNI';

    FOR r IN (SELECT id FROM ORGANIZACION ORDER BY id) LOOP
        n_orgs := n_orgs + 1;
        v_orgs(n_orgs) := r.id;
    END LOOP;

    FOR i IN 1..36 LOOP
        v_nom := CASE MOD(i * 5 - 1, 14) + 1
            WHEN 1 THEN 'Carlos' WHEN 2 THEN 'María' WHEN 3 THEN 'Luis'
            WHEN 4 THEN 'Rosa' WHEN 5 THEN 'Jorge' WHEN 6 THEN 'Elena'
            WHEN 7 THEN 'Pedro' WHEN 8 THEN 'Lucía' WHEN 9 THEN 'Miguel'
            WHEN 10 THEN 'Sofía' WHEN 11 THEN 'Diego' WHEN 12 THEN 'Patricia'
            WHEN 13 THEN 'Andrés' ELSE 'Valeria'
        END;

        v_ape := CASE MOD(i * 3 - 1, 8) + 1
            WHEN 1 THEN 'Quispe Pérez' WHEN 2 THEN 'Huamán Flores'
            WHEN 3 THEN 'Mamani Rojas' WHEN 4 THEN 'Chávez Mendoza'
            WHEN 5 THEN 'Torres Vargas' WHEN 6 THEN 'Castro Paredes'
            WHEN 7 THEN 'Ramos Silva' ELSE 'Gutiérrez Díaz'
        END;

        BEGIN
            INSERT INTO ENCARGADO (
                organizacion_id, tipo_documento_id, nro_documento,
                nombres, apellidos, telefono
            ) VALUES (
                v_orgs(MOD(i * 7 - 1, n_orgs) + 1),
                v_tdoc_dni,
                TO_CHAR(72000000 + i * 1357),
                v_nom,
                v_ape,
                '9' || LPAD(TO_CHAR(62000000 + i * 4817), 8, '0')
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 13. ENTREGA (hasta 36 entregas deterministas sobre solicitudes ACEPTADA)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_vehs  t_ids;
    n_vehs  PLS_INTEGER := 0;
    v_cnt   PLS_INTEGER := 0;
    v_sit   VARCHAR2(15);
    v_fprog TIMESTAMP WITH LOCAL TIME ZONE;
    v_fsal  TIMESTAMP WITH LOCAL TIME ZONE;
    v_flleg TIMESTAMP WITH LOCAL TIME ZONE;
BEGIN
    FOR r IN (SELECT id FROM VEHICULO ORDER BY id) LOOP
        n_vehs := n_vehs + 1;
        v_vehs(n_vehs) := r.id;
    END LOOP;

    FOR s IN (
        SELECT id, fecha_solicitud
        FROM SOLICITUD
        WHERE estado = 'ACEPTADA'
        ORDER BY id
    ) LOOP
        EXIT WHEN v_cnt >= 36;
        v_cnt := v_cnt + 1;

        v_sit := CASE MOD(v_cnt * 3, 7)
            WHEN 0 THEN 'COMPLETADO'
            WHEN 1 THEN 'EN_RUTA'
            WHEN 2 THEN 'COMPLETADO'
            WHEN 3 THEN 'PROGRAMADO'
            WHEN 4 THEN 'COMPLETADO'
            WHEN 5 THEN 'FALLIDO'
            ELSE 'CANCELADA'
        END;

        v_fprog := s.fecha_solicitud + NUMTODSINTERVAL(2 + MOD(v_cnt * 5, 20), 'HOUR');
        v_fsal  := CASE WHEN v_sit IN ('COMPLETADO', 'EN_RUTA', 'FALLIDO')
                        THEN v_fprog + NUMTODSINTERVAL(1 + MOD(v_cnt, 3), 'HOUR')
                        ELSE NULL
                   END;
        v_flleg := CASE WHEN v_sit = 'COMPLETADO'
                        THEN v_fsal + NUMTODSINTERVAL(1 + MOD(v_cnt * 2, 4), 'HOUR')
                        ELSE NULL
                   END;

        BEGIN
            INSERT INTO ENTREGA (
                solicitud_id, vehiculo_id, situacion_entrega,
                momento_programado, momento_salida, momento_llegada,
                latitud, longitud, evidencia_fotografica_url,
                observaciones, fecha_actualizacion
            ) VALUES (
                s.id,
                v_vehs(MOD(v_cnt * 5 - 1, n_vehs) + 1),
                v_sit,
                v_fprog,
                v_fsal,
                v_flleg,
                ROUND(-12.22 + (MOD(v_cnt * 11, 35) * 0.01), 7),
                ROUND(-77.14 + (MOD(v_cnt * 7, 24) * 0.01), 7),
                CASE WHEN v_sit = 'COMPLETADO'
                     THEN 'https://evidencias.replato.pe/entregas/sol_' || s.id || '.jpg'
                     ELSE NULL
                END,
                CASE v_sit
                    WHEN 'COMPLETADO' THEN 'Entrega conforme y recepcionada en destino'
                    WHEN 'EN_RUTA' THEN 'Unidad en traslado hacia punto de entrega'
                    WHEN 'PROGRAMADO' THEN 'Pendiente de inicio de ruta'
                    WHEN 'FALLIDO' THEN 'No se pudo concretar en el horario previsto'
                    ELSE 'Entrega cancelada por coordinación'
                END,
                v_fprog + NUMTODSINTERVAL(1 + MOD(v_cnt * 3, 5), 'HOUR')
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 14. ENTREGA_ENCARGADO (asignaciones deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_encs t_ids;
    n_encs PLS_INTEGER := 0;
BEGIN
    FOR r IN (SELECT id FROM ENCARGADO ORDER BY id) LOOP
        n_encs := n_encs + 1;
        v_encs(n_encs) := r.id;
    END LOOP;

    FOR e IN (SELECT id, situacion_entrega FROM ENTREGA ORDER BY id) LOOP
        FOR k IN 1..(1 + MOD(e.id, 2)) LOOP
            BEGIN
                INSERT INTO ENTREGA_ENCARGADO (
                    entrega_id, encargado_id, rol_operativo, firmo_entrega
                ) VALUES (
                    e.id,
                    v_encs(MOD((e.id * 5 + k * 3) - 1, n_encs) + 1),
                    CASE k WHEN 1 THEN 'RESPONSABLE' ELSE 'CHOFER' END,
                    CASE WHEN e.situacion_entrega = 'COMPLETADO' AND k = 1 THEN 1 ELSE 0 END
                );
            EXCEPTION
                WHEN DUP_VAL_ON_INDEX THEN NULL;
            END;
        END LOOP;
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 15. INCIDENCIA (32 incidencias deterministas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_tinc t_ids;
    v_usrs t_ids;
    n_tinc PLS_INTEGER := 0;
    n_usrs PLS_INTEGER := 0;

    v_desc VARCHAR2(300);
    v_cnt  PLS_INTEGER := 0;
BEGIN
    FOR r IN (SELECT id FROM TIPO_INCIDENCIA ORDER BY id) LOOP
        n_tinc := n_tinc + 1;
        v_tinc(n_tinc) := r.id;
    END LOOP;

    FOR r IN (SELECT id FROM USUARIO ORDER BY id) LOOP
        n_usrs := n_usrs + 1;
        v_usrs(n_usrs) := r.id;
    END LOOP;

    FOR e IN (SELECT id, momento_programado FROM ENTREGA ORDER BY id) LOOP
        EXIT WHEN v_cnt >= 32;
        v_cnt := v_cnt + 1;

        v_desc := CASE MOD(v_cnt * 3 - 1, 5) + 1
            WHEN 1 THEN 'Se reportó retraso de 40 minutos en el punto de recojo por tráfico'
            WHEN 2 THEN 'Se verificó variación en el peso respecto a lo registrado inicialmente'
            WHEN 3 THEN 'El contacto no respondió al llegar a la dirección indicada'
            WHEN 4 THEN 'Uno de los paquetes presentó abolladura leve durante el traslado'
            ELSE 'Se coordinó reprogramación para evitar pérdida de cadena de frío'
        END;

        INSERT INTO INCIDENCIA (
            entrega_id, usuario_reporta_id, tipo_incidencia_id,
            descripcion, estado, fecha_reporte
        ) VALUES (
            e.id,
            v_usrs(MOD(v_cnt * 7 - 1, n_usrs) + 1),
            v_tinc(MOD(v_cnt * 5 - 1, n_tinc) + 1),
            v_desc,
            CASE MOD(v_cnt, 3)
                WHEN 1 THEN 'ABIERTA'
                WHEN 2 THEN 'EN_REVISION'
                ELSE 'RESUELTA'
            END,
            e.momento_programado + NUMTODSINTERVAL(1 + MOD(v_cnt * 2, 8), 'HOUR')
        );
    END LOOP;
END;
/

-- ----------------------------------------------------------------------------
-- 16. CALIFICACION (hasta 36 calificaciones deterministas y válidas)
-- ----------------------------------------------------------------------------
DECLARE
    TYPE t_ids IS TABLE OF NUMBER INDEX BY PLS_INTEGER;
    v_usrs  t_ids;
    n_usrs  PLS_INTEGER := 0;

    v_eval  NUMBER;
    v_evado NUMBER;
    v_com   VARCHAR2(200);
    v_cnt   PLS_INTEGER := 0;
BEGIN
    FOR r IN (SELECT id FROM USUARIO ORDER BY id) LOOP
        n_usrs := n_usrs + 1;
        v_usrs(n_usrs) := r.id;
    END LOOP;

    FOR e IN (SELECT id, momento_programado FROM ENTREGA ORDER BY id) LOOP
        EXIT WHEN v_cnt >= 36;
        v_cnt := v_cnt + 1;

        v_eval  := v_usrs(MOD(v_cnt * 5 - 1, n_usrs) + 1);
        v_evado := v_usrs(MOD(v_cnt * 5 + 1, n_usrs) + 1);
        IF v_eval = v_evado THEN
            v_evado := v_usrs(MOD(v_cnt * 5 + 2, n_usrs) + 1);
        END IF;

        v_com := CASE MOD(v_cnt * 4 - 1, 5) + 1
            WHEN 1 THEN 'Buena comunicación y cumplimiento de horarios'
            WHEN 2 THEN 'Alimentos en buen estado y entrega ordenada'
            WHEN 3 THEN 'Atención cordial en el punto de recojo'
            WHEN 4 THEN 'Hubo demora leve, pero se logró completar la entrega'
            ELSE 'Excelente coordinación durante todo el proceso'
        END;

        BEGIN
            INSERT INTO CALIFICACION (
                entrega_id, evaluador_id, evaluado_id,
                puntaje, comentario, fecha
            ) VALUES (
                e.id,
                v_eval,
                v_evado,
                1 + MOD(v_cnt * 3, 5),
                v_com,
                e.momento_programado + NUMTODSINTERVAL(2 + MOD(v_cnt * 3, 12), 'HOUR')
            );
        EXCEPTION
            WHEN DUP_VAL_ON_INDEX THEN NULL;
        END;
    END LOOP;
END;
/

COMMIT;