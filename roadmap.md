# Roadmap
- [x] Corregir el error «column reference x is ambiguous» al guardar un gasto manual compartido y verificar el guardado.
- [x] Mostrar en Portafolio los 85 mil de Banco añadidos en Patrimonio, usando la misma cuenta sin duplicarla.
- [x] Permitir editar y eliminar con confirmación todos los pasivos de Patrimonio, incluidas deudas e hipotecas del perfil.
- [ ] Corregir la conversión de moneda al guardar/descartar Mi perfil y el conteo de la parte propia al compartir con varias personas; fallos confirmados, pendiente de aprobar el plan transaccional.
- [ ] Recuperar la edición de gastos compartidos antiguos sin mezclar movimientos; pendiente de aprobar el plan de recuperación segura.
- [x] Permitir editar gastos a ambos participantes y sincronizar sus movimientos.
- [x] Ofrecer reparto igual, porcentajes o montos al tomar/subir fotos.

- [x] Home en escritorio: acceso flotante a Contacto y menú visible al bajar; mantener móvil sin cambios.

- [x] Acceso flotante de contacto: más compacto, abanico de tres rayitas verdes bien colocado y halo verde titilando detrás de la foto.
- [x] Acceso flotante de contacto: un poco más grande, glow circular más sutil y bocadillo «¿Tienes dudas?» que aparece solo al bajar.
- [x] Acceso flotante de contacto: las tres rayitas verdes de vuelta en la esquina superior izquierda del bocadillo.
- [x] Productos del ticket: tienda y fecha bajo cada producto y categoría como botón pequeño; nombres de tienda unificados (AhorraMas, Super Ponzano, MPDIA).
- [x] Análisis de súper: frase de ayuda de una sola línea sin recortar en móvil, en español e inglés.



- [x] Portada: Tracking de Gastos diarios primero, Análisis de gasto segundo y Portfolio tercero; muestra basada en Mis gastos diarios.
- [x] Hacer la muestra de gastos diarios más gráfica con el diseño elegido «Gráfico y movimientos».

- [ ] Análisis de nightlife: salidas al mes, ticket promedio por salida y cómo bajarlo para entrar en el budget.
- [ ] Ajustar editor de gasto y resumen compartido para iPhone 14; notificar al otro participante cuando se crea o elimina un gasto y sincronizar la eliminación.

- [x] Registrar cada pago compartido con quién pagó, importe, fecha e historial; mostrar saldo remanente y separar el símbolo de moneda del monto.

- [x] Ajustar el resumen de compartidos de septiembre a los movimientos visibles y sus importes exactos.

- [x] Permitir registrar pagos parciales o completos en el balance compartido y mostrar saldo saldado al llegar a cero.

- [x] Reordenar las cifras compartidas como la referencia y sincronizar total, parte y balance al editar gastos.

- [x] Mostrar el icono compartido y el nombre de Carlos dentro de la categoría; conservar los productos del recibo compartido.

- [x] Gasto manual: ofrecer todas las categorías del plan y permitir añadir a una persona desde la parte inferior del formulario.
- [x] Gasto manual: mostrar «Compartido» con avatares y botón Añadir como la referencia, conservando el reparto existente.
- [x] Gasto por voz: mostrar personas compartidas como en el gasto manual; guardar la parte propia y cerrar la confirmación tras guardar.

- [x] Numerar los 12 rubros del súper, mostrar ejemplos de productos que corresponden a cada uno y listar como reglas solo las correcciones guardadas, no todos los tickets leídos.

- [x] Mostrar en Reglas del súper los 12 rubros y los productos detectados en tickets, junto con las correcciones que se reutilizan en futuros tickets.

- [x] Incluir tickets de gastos compartidos en los rubros del súper, contando únicamente la parte propia, y hacer plegable el análisis de tickets.

- [x] Corregir aceitunas, pechuga y caramelos en el análisis del súper; mostrar la leyenda de cada rubro y permitir reglas del súper sincronizadas desde Importar gastos.

- [x] Clasificar los productos del súper en los 12 rubros acordados y mostrar solo los que tienen gasto.

- [x] Ajustar menú lateral para que todos los planes aprovechen la altura disponible y muestren todos los accesos sin scroll.

- [x] Verificar campo "Nombre de la categoría" a ancho completo (CSS aplicado; compilación OK)
- [x] Consejos con IA: detectar la categoría según lo que dice el usuario (no siempre la misma)
- [x] Mostrar confirmación del código de invitación aplicado y llevar al inicio al cerrarla
- [x] Permitir hasta dos objetivos y recorrido corto cuando gastos sea el único objetivo
- [x] Mantener el onboarding completo para gastos, omitir solo el paso 8 y simplificar el último paso
- [x] Cuatro planes: Gratis, Pro, Inversor y Familiar con accesos y menú acordes
- [x] Precios regionales USD, España 3/5/7 y checkout a juego; retirar Corporativo
- [x] Comprobar menú, precios y acceso por nivel en móvil y escritorio
- [x] Hacer desplegable “Descubre más” y mostrar nombres y etiquetas completos
- [x] Dar etiquetas visibles y diferenciadas a Inversor y Familiar
- [x] Renombrar Distribución del dinero a Metas de ahorro, abrirla en Gratis y permitir metas editables

- [x] Unificar Flujo de dinero + Destino del ahorro en un solo sankey (Ingresos → Gastos/Ahorro/Lifestyle → Metas/Inversiones/Disponible)
- [x] Líneas del flujo más finas + editor arriba para destinar dinero a inversiones y metas

- [x] Al cambiar de plan, actualizar el nombre del plan en el menú al instante y refrescar la app automáticamente (invalidación de la suscripción + recarga a los 1,5 s en subscription-manager)
- [ ] Verificar el menú del plan Familiar en navegador: bloqueado porque la sesión firmando no pasa la autenticación del preview; el cambio es solo la etiqueta "Mi dinero" y el layout Familiar ya se verificó antes

- [ ] /retiro: "Aporte mensual" debe sugerir por defecto el monto mensual necesario para llegar a la meta; editable; si cambia el ahorro (inversión) se recalcula; subtítulo debajo del box explicando el cálculo.
- [x] Análisis de nightlife: salidas al mes, ticket promedio por salida y cómo bajarlo para entrar en el budget (tarjeta forzosa + veredicto por plan).
- [ ] Revisar que el análisis con IA se relance al cambiar de periodo (con "Last month" seguía mostrando el texto del periodo anterior).
- [x] Diálogo de activos: «Monto invertido» pasa a «Inversión inicial» y «Valor actual» a «Precio de entrada» (Portafolio y Patrimonio)
- [x] Simplificar deuda/préstamo a nombre, tipo de pasivo, monto, tasa y fecha.
- [x] Añadir tipos habituales de pasivo al selector: préstamo, TDC, hipoteca y otras deudas comunes.
- [x] Registro gratis: la prueba de 14 días concede el plan que la persona eligió (Pro, Inversor o Familiar) en lugar de siempre Pro.
- [x] Perfil extra de hijos: el botón ya no abre el pago; lleva al registro gratis en la página de precios.

- [ ] Preparar carrusel y reel animado del artículo de los cinco boring businesses para LinkedIn e Instagram; publicación pendiente de aprobación y conexión de Instagram.
- [x] LinkedIn (página What is Your Number): Buffer conectado y primera publicación de prueba enviada (boring businesses, 4 láminas).

- [x] Panel de control: pestaña «Redes» con vista previa de posts por red (LinkedIn e Instagram), storyboard de reels por red y aprobación de cada pieza.
- [x] Redes: un solo post de 7 imágenes (intro, 5 negocios, cierre) en carrusel y fecha y hora de publicación visibles por pieza.
- [x] Redes: quitar el cuadro de enlaces de imágenes y mostrar los reels como vídeo reproducible con barra de tiempo.
- [ ] Reels con voz en español neutro: narración escrita por escena y reproductor listo; falta que Oscar elija la voz para grabar el audio y ajustar los tiempos.
