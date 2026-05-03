// Cargar cuentas del almacenamiento local
let cuentas = JSON.parse(localStorage.getItem('banco_osito_cuentas')) || [];
let usuarioActivo = null;
let operacionActual = "";

// Cambiar entre "pantallas"
function mostrarPantalla(id) {
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    document.getElementById(id).style.display = 'block';
}

// 1. REGISTRO
function registrarUsuario() {
    const nombre = document.getElementById('regNombre').value;
    const apellido = document.getElementById('regApellido').value;
    const clave = document.getElementById('regClave').value;
    const saldo = parseFloat(document.getElementById('regSaldo').value);
    
    if(!nombre || !apellido || !clave || isNaN(saldo)) return alert("DATOS INCOMPLETOS");

    const nuevaCuenta = {
        nombreCompleto: `${nombre} ${apellido}`.toUpperCase(),
        numeroCuenta: Math.floor(100000 + Math.random() * 900000), // Cuenta de 6 dígitos
        clave: clave,
        saldo: saldo,
        movimientos: [`DEPÓSITO INICIAL: +$${saldo}`]
    };

    cuentas.push(nuevaCuenta);
    localStorage.setItem('banco_osito_cuentas', JSON.stringify(cuentas));
    alert(`USUARIO CREADO CON ÉXITO\nSU N° DE CUENTA ES: ${nuevaCuenta.numeroCuenta}`);
    mostrarPantalla('menuPrincipal');
}

// 2. LOGIN
function login() {
    const nombre = document.getElementById('logNombre').value.toUpperCase();
    const clave = document.getElementById('logClave').value;

    usuarioActivo = cuentas.find(c => c.nombreCompleto === nombre && c.clave === clave);

    if (usuarioActivo) {
        document.getElementById('infoUsuario').innerText = `CLIENTE: ${usuarioActivo.nombreCompleto}\nN° CTA: ${usuarioActivo.numeroCuenta}`;
        mostrarPantalla('pantallaCajero');
    } else {
        alert("DATOS INCORRECTOS O CUENTA NO EXISTENTE");
    }
}

// 3. LOGICA DE OPERACIONES (TRANSFERENCIA INCLUIDA)
function mostrarOperacion(tipo) {
    operacionActual = tipo;
    const divInputs = document.getElementById('inputsOperacion');
    divInputs.innerHTML = "";
    document.getElementById('tituloOperacion').innerText = tipo.toUpperCase();

    if (tipo === 'transferencia') {
        divInputs.innerHTML = `
            <input type="text" id="destNombre" placeholder="NOMBRE DESTINATARIO">
            <input type="number" id="destCuenta" placeholder="N° CUENTA DESTINO">
            <input type="number" id="montoOp" placeholder="MONTO $">
            <input type="password" id="confirmClave" placeholder="CONFIRME SU CLAVE">
        `;
    } else if (tipo === 'deposito' || tipo === 'retiro') {
        divInputs.innerHTML = `<input type="number" id="montoOp" placeholder="MONTO $">`;
    }
    mostrarPantalla('pantallaOperacion');
}

function ejecutarOperacion() {
    const monto = parseFloat(document.getElementById('montoOp')?.value || 0);
    
    if (operacionActual === 'transferencia') {
        const nroDest = document.getElementById('destCuenta').value;
        const nomDest = document.getElementById('destNombre').value.toUpperCase();
        const claveConf = document.getElementById('confirmClave').value;

        // Validaciones
        if (claveConf !== usuarioActivo.clave) return alert("CLAVE INCORRECTA");
        if (usuarioActivo.saldo < monto) return alert("SALDO INSUFICIENTE");
        
        const receptor = cuentas.find(c => c.numeroCuenta == nroDest && c.nombreCompleto === nomDest);
        if (!receptor) return alert("LOS DATOS DEL DESTINATARIO NO COINCIDEN");

        // Transferir
        usuarioActivo.saldo -= monto;
        receptor.saldo += monto;
        usuarioActivo.movimientos.push(`TRANSFERENCIA ENVIADA: -$${monto} A ${receptor.nombreCompleto}`);
        receptor.movimientos.push(`TRANSFERENCIA RECIBIDA: +$${monto} DE ${usuarioActivo.nombreCompleto}`);
        
        alert(`TRANSFERENCIA EXITOSA\nNUEVO SALDO: $${usuarioActivo.saldo}`);
    } 
    else if (operacionActual === 'deposito') {
        usuarioActivo.saldo += monto;
        usuarioActivo.movimientos.push(`DEPÓSITO: +$${monto}`);
        alert(`GRACIAS POR DEPOSITAR COSITO. NUEVO SALDO: $${usuarioActivo.saldo}`);
    }
    else if (operacionActual === 'retiro') {
        if (usuarioActivo.saldo >= monto) {
            usuarioActivo.saldo -= monto;
            usuarioActivo.movimientos.push(`RETIRO: -$${monto}`);
            alert(`GRACIAS POR RETIRAR EN BANCO OSITO. SALDO RESTANTE: $${usuarioActivo.saldo}`);
        } else {
            alert("SALDO INSUFICIENTE");
        }
    }

    localStorage.setItem('banco_osito_cuentas', JSON.stringify(cuentas));
    mostrarPantalla('pantallaCajero');
}

function consultarSaldo() {
    alert(`SU SALDO ES: $${usuarioActivo.saldo}\n\nMOVIMIENTOS:\n${usuarioActivo.movimientos.join('\n')}`);
}
