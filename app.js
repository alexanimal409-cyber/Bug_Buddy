// Sistema de Depuración de Código Didáctico
// Lógica de la aplicación web

class StudentManager {
    constructor() {
        this.students = [];
        this.dataFile = 'data.json';
        this.localStorageKey = 'bugBuddyData';
        this.init();
    }

    async init() {
        await this.loadData();
        this.setupEventListeners();
        this.renderStudents();
        this.updateStats();
    }

    // Lectura y Consumo de Datos - PRIORIDAD: localStorage
    async loadData() {
        try {
            // PRIMERO: Intentar cargar desde localStorage (almacenamiento persistente en el navegador)
            const localData = localStorage.getItem(this.localStorageKey);
            if (localData) {
                const parsedData = JSON.parse(localData);
                this.students = parsedData.students || [];
                console.log('✅ Progreso cargado desde el navegador:', this.students.length, 'estudiantes');
                return;
            }

            // SEGUNDO: Si no hay datos en localStorage, intentar cargar desde data.json
            const response = await fetch(this.dataFile);
            const data = await response.json();
            this.students = data.students || [];
            console.log('📂 Registros de práctica cargados desde data.json:', this.students.length, 'estudiantes');
            
            // Guardar inmediatamente en localStorage para persistencia futura
            await this.saveData();
        } catch (error) {
            console.error('❌ Error al cargar datos:', error);
            this.students = [];
            console.log('ℹ️ Iniciando con array vacío de estudiantes');
        }
    }

    // Guardar datos en localStorage (almacenamiento persistente en el navegador)
    async saveData() {
        try {
            const data = {
                students: this.students,
                metadata: {
                    created: new Date().toISOString().split('T')[0],
                    lastUpdated: new Date().toISOString(),
                    version: "1.0"
                }
            };

            // Guardar en localStorage - PERSISTENTE en el navegador
            localStorage.setItem(this.localStorageKey, JSON.stringify(data));
            console.log('💾 Datos guardados en localStorage exitosamente');
            console.log('📊 Total estudiantes guardados:', this.students.length);
            
            // Verificar que los datos se guardaron correctamente
            const savedData = localStorage.getItem(this.localStorageKey);
            if (savedData) {
                console.log('✅ Verificación: Datos almacenados correctamente en localStorage');
            } else {
                console.error('❌ Error: No se pudieron guardar los datos en localStorage');
            }
        } catch (error) {
            console.error('❌ Error al guardar datos en localStorage:', error);
            this.showAlert('Error al guardar datos localmente. Por favor verifique el almacenamiento del navegador.', 'error');
        }
    }

    // Configurar event listeners
    setupEventListeners() {
        const studentForm = document.getElementById('studentForm');
        const runCodeBtn = document.getElementById('runCode');
        const clearCodeBtn = document.getElementById('clearCode');

        if (studentForm) {
            studentForm.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        if (runCodeBtn) {
            runCodeBtn.addEventListener('click', () => this.runCode());
        }

        if (clearCodeBtn) {
            clearCodeBtn.addEventListener('click', () => this.clearCode());
        }

        // Event listener para guardar datos antes de cerrar la página
        window.addEventListener('beforeunload', () => {
            this.saveData();
        });

        // Event listener para guardar datos cuando la página se oculta/minoimiza
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.saveData();
            }
        });
    }

    // Manejar envío del formulario de registro
    async handleFormSubmit(event) {
        event.preventDefault();

        const form = event.target;
        const student = this.createStudentFromForm(form);

        if (!this.validateStudent(student)) {
            return;
        }

        this.setStudentPracticeStatus(student);
        this.students.push(student);

        await this.saveData();
        this.renderStudents();
        this.updateStats();
        form.reset();
    }

    // Convierte los campos del formulario al modelo usado por la aplicación.
    createStudentFromForm(form) {
        const formData = new FormData(form);

        return {
            id: Date.now(),
            name: formData.get('studentName').trim(),
            email: formData.get('studentEmail').trim(),
            level: formData.get('studentLevel'),
            exercises: parseInt(formData.get('studentExercises')),
            course: formData.get('studentCourse').trim() || 'No especificado',
            registeredAt: new Date().toISOString(),
            status: 'active'
        };
    }

    // Valida los datos y comunica el primer error que impide registrar.
    validateStudent(student) {
        // REGLA DE NEGOCIO: Validación de rango numérico para ejercicios
        if (student.exercises < 0 || student.exercises > 100) {
            this.showAlert('Los ejercicios de práctica deben estar entre 0 y 100.', 'error');
            return false;
        }

        // REGLA DE NEGOCIO: Validación de campos vacíos
        if (!student.name || !student.email || !student.level) {
            this.showAlert('Completa el nombre, el correo y el nivel para registrar el progreso.', 'error');
            return false;
        }

        // REGLA DE NEGOCIO: El nombre completo no puede contener números
        if (/\d/.test(student.name)) {
            this.showAlert('Escribe el nombre sin números para continuar.', 'error');
            return false;
        }

        // REGLA DE NEGOCIO: Validación de formato de email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(student.email)) {
            this.showAlert('Revisa el formato del correo electrónico.', 'error');
            return false;
        }

        return true;
    }

    // Asigna la etapa de práctica y muestra el mensaje correspondiente.
    setStudentPracticeStatus(student) {
        // REGLA DE NEGOCIO: Determinar estado basado en ejercicios completados
        // Si el estudiante ha completado menos de 5 ejercicios, se marca como inactivo
        if (student.exercises < 5) {
            student.status = 'inactive';
            this.showAlert('Progreso guardado en la etapa inicial (menos de 5 ejercicios). ¡Cada práctica cuenta!', 'warning');
        } else {
            this.showAlert('Progreso guardado. ¡Sigue practicando!', 'success');
        }
    }

    // Renderizar tabla de estudiantes
    renderStudents() {
        const tbody = document.getElementById('studentsTableBody');
        
        if (!tbody) return;

        if (this.students.length === 0) {
            tbody.innerHTML = `
                <tr class="no-data">
                    <td colspan="7">Aún no hay estudiantes en seguimiento. Registra uno para comenzar.</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.students.map(student => `
            <tr>
                <td>${this.escapeHtml(student.name)}</td>
                <td>${this.escapeHtml(student.email)}</td>
                <td>${this.capitalizeFirst(student.level)}</td>
                <td>${student.exercises}</td>
                <td>${this.escapeHtml(student.course)}</td>
                <td class="status-${student.status}">
                    ${student.status === 'active' ? 'En práctica' : 'Primeros pasos'}
                </td>
                <td>
                    <button class="btn btn-danger" onclick="studentManager.deleteStudent(${student.id})">
                        Quitar registro
                    </button>
                </td>
            </tr>
        `).join('');
    }

    // Eliminar estudiante
    async deleteStudent(id) {
        if (!confirm('¿Quieres quitar a este estudiante del seguimiento?')) {
            return;
        }

        this.students = this.students.filter(student => student.id !== id);
        await this.saveData();
        this.renderStudents();
        this.updateStats();
        this.showAlert('Registro de progreso eliminado.', 'success');
    }

    // Actualizar estadísticas
    updateStats() {
        const totalStudents = this.students.length;
        const activeStudents = this.students.filter(s => s.status === 'active').length;
        const avgExercises = totalStudents > 0 
            ? Math.round(this.students.reduce((sum, s) => sum + s.exercises, 0) / totalStudents)
            : 0;

        const totalElement = document.getElementById('totalStudents');
        const activeElement = document.getElementById('activeStudents');
        const avgElement = document.getElementById('avgExercises');

        if (totalElement) totalElement.textContent = totalStudents;
        if (activeElement) activeElement.textContent = activeStudents;
        if (avgElement) avgElement.textContent = avgExercises;
    }

    // Ejecutar código en el editor
    runCode() {
        const codeEditor = document.getElementById('codeEditor');
        const consoleOutput = document.getElementById('consoleOutput');
        
        if (!codeEditor || !consoleOutput) return;

        const code = codeEditor.value;
        
        // Limpiar consola
        consoleOutput.innerHTML = '';

        const logs = [];
        const originalLog = console.log;
        const result = this.captureConsoleLogs(
            () => eval(code + '\n//# sourceURL=bugbuddy-user-code.js'),
            logs,
            originalLog
        );
        this.renderExecutionResult(consoleOutput, result, code);
    }

    // Captura los mensajes del ejercicio y restaura la consola incluso si falla.
    captureConsoleLogs(execute, logs, originalLog) {
        console.log = (...args) => {
            logs.push(args.map(arg => 
                typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
            ).join(' '));
        };

        try {
            execute();
            return { logs, error: null, failed: false };
        } catch (error) {
            return { logs, error, failed: true };
        } finally {
            console.log = originalLog;
        }
    }

    // Presenta en la consola de la página el resultado de la ejecución.
    renderExecutionResult(consoleOutput, result, code) {
        if (result.failed) {
            const message = result.error && result.error.message
                ? result.error.message
                : String(result.error);
            this.appendConsoleMessage(consoleOutput, '> Error de JavaScript: ' + message, 'error');
            this.renderErrorDetails(consoleOutput, result.error, code);
            return;
        }

        if (result.logs.length > 0) {
            result.logs.forEach(log => {
                this.appendConsoleMessage(consoleOutput, '> ' + log, 'success');
            });
        } else {
            this.appendConsoleMessage(
                consoleOutput,
                '> El código terminó sin mostrar mensajes. Prueba agregando console.log(...).',
                'warning'
            );
        }

        this.appendConsoleMessage(consoleOutput, '> ¡Listo! El código terminó sin errores.', 'success');
    }

    // Muestra la ubicación reportada por JavaScript y una sugerencia breve.
    renderErrorDetails(consoleOutput, error, code) {
        const location = this.getErrorLocation(error, code);
        const lines = code.split(/\r\n|\r|\n/);
        const sourceLine = location ? lines[location.line - 1] : '';
        const suggestion = this.getErrorSuggestion(error, sourceLine);

        if (location) {
            if (sourceLine !== undefined) {
                const range = this.getErrorRange(sourceLine, location.column, error);
                const lineLabel = document.createElement('p');
                lineLabel.className = 'error-location';
                lineLabel.textContent = 'Línea ' + location.line + ', columna ' + location.column + ':';
                consoleOutput.appendChild(lineLabel);

                const codeFrame = document.createElement('pre');
                codeFrame.className = 'error-code-frame';
                codeFrame.textContent = this.formatErrorCodeFrame(
                    location.line,
                    sourceLine,
                    location.column,
                    range
                );
                consoleOutput.appendChild(codeFrame);
            }
        } else {
            this.appendConsoleMessage(
                consoleOutput,
                'No se pudo determinar la línea exacta del error.',
                'warning'
            );
        }

        this.appendConsoleMessage(consoleOutput, 'Sugerencia: ' + suggestion, 'warning');
    }

    // Interpreta líneas y columnas de los formatos de stack trace habituales.
    getErrorLocation(error, code) {
        if (error && error.name === 'SyntaxError') {
            return this.getSyntaxErrorLocation(error, code);
        }

        const stack = error && typeof error.stack === 'string' ? error.stack : '';
        const match = stack.match(/bugbuddy-user-code\.js:(\d+):(\d+)/);

        if (!match) return null;

        return {
            line: Number(match[1]),
            column: Number(match[2])
        };
    }

    // Los motores no siempre incluyen la ubicación del código en SyntaxError.stack.
    getSyntaxErrorLocation(error, code) {
        const message = error && error.message ? error.message : '';
        const tokenMatch = message.match(/Unexpected (?:token|identifier)\s+['"]([^'"]+)['"]/i);

        if (tokenMatch) {
            const offset = code.lastIndexOf(tokenMatch[1]);
            if (offset >= 0) return this.getLineAndColumn(code, offset);
        }

        if (/unexpected end of input|missing .+ after/i.test(message)) {
            const lastLineIndex = code.split(/\r\n|\r|\n/).reduce((lastIndex, line, index) => {
                return line.trim() ? index : lastIndex;
            }, -1);
            const lines = code.split(/\r\n|\r|\n/);
            const line = Math.max(0, lastLineIndex);
            return {
                line: line + 1,
                column: lines[line].length + 1
            };
        }

        return null;
    }

    // Convierte un índice UTF-16 del código en línea y columna basadas en uno.
    getLineAndColumn(code, offset) {
        const beforeError = code.slice(0, offset);
        const lines = beforeError.split(/\r\n|\r|\n/);
        return {
            line: lines.length,
            column: lines[lines.length - 1].length + 1
        };
    }

    // Resalta el identificador o propiedad mencionados por los errores comunes.
    getErrorRange(sourceLine, column, error) {
        const message = error && error.message ? error.message : '';
        let token = '';
        let match = message.match(/^(.+) is not defined$/);

        if (match) {
            token = match[1];
        } else {
            match = message.match(/reading ['"]([^'"]+)['"]/);
            if (match) token = match[1];
        }

        if (token) {
            const escapedToken = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const tokenPattern = new RegExp(escapedToken, 'g');
            let tokenMatch;
            let closestMatch = null;
            let closestDistance = Infinity;

            while ((tokenMatch = tokenPattern.exec(sourceLine)) !== null) {
                const distance = Math.abs(tokenMatch.index - (column - 1));
                if (distance < closestDistance) {
                    closestMatch = tokenMatch;
                    closestDistance = distance;
                }
            }

            if (closestMatch) return closestMatch[0].length;
        }

        return sourceLine.length > 0 ? 1 : 0;
    }

    // Ofrece una acción orientativa sin asumir la intención del código.
    getErrorSuggestion(error, sourceLine) {
        const message = error && error.message ? error.message : '';

        if (/^(.+) is not defined$/.test(message)) {
            const name = message.match(/^(.+) is not defined$/)[1];
            return 'Corrige el nombre "' + name + '" o declara esa variable antes de usarla (por ejemplo, con const o let).';
        }

        if (/cannot read propert(?:y|ies) of (?:undefined|null)/i.test(message)) {
            const propertyMatch = message.match(/reading ['"]([^'"]+)['"]/);
            if (propertyMatch) {
                const property = propertyMatch[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const accessMatch = sourceLine.match(
                    new RegExp('([A-Za-z_$][\\w$]*)\\s*\\.\\s*' + property + '\\b')
                );
                if (accessMatch) {
                    return 'Reemplaza "' + accessMatch[0] + '" por "' +
                        accessMatch[1] + '?.' + propertyMatch[1] +
                        '" para evitar el acceso cuando el valor sea nulo.';
                }
            }

            return 'Inicializa el valor antes de acceder a su propiedad; si puede faltar, usa acceso opcional (por ejemplo, objeto?.propiedad).';
        }

        if (/is not a function/i.test(message)) {
            return 'Verifica que el valor llamado sea una función; corrige el nombre o reemplaza la llamada por la operación adecuada.';
        }

        if (error && error.name === 'SyntaxError') {
            const declarationMatch = sourceLine.match(/\b(const|let|var)\s*=/);
            if (declarationMatch) {
                return 'Añade un nombre de variable antes de "="; por ejemplo, reemplaza "' +
                    declarationMatch[1] + ' = 2" por "' + declarationMatch[1] + ' total = 2".';
            }

            return 'Revisa el símbolo señalado y comprueba que los paréntesis, llaves, corchetes, comas y comillas estén completos.';
        }

        return 'Revisa la expresión señalada y ajusta el nombre, el valor o el operador para que coincida con el tipo de dato esperado.';
    }

    // Dibuja la línea del error y un marcador alineado con la columna reportada.
    formatErrorCodeFrame(lineNumber, sourceLine, column, range) {
        const number = String(lineNumber);
        const prefix = ' '.repeat(number.length);
        const markerLength = Math.max(1, Math.min(range, sourceLine.length - column + 2));
        return number + ' | ' + sourceLine + '\n' +
            prefix + ' | ' + ' '.repeat(Math.max(0, column - 1)) + '^'.repeat(markerLength);
    }

    // Añade una línea con el estilo adecuado a la salida del depurador.
    appendConsoleMessage(consoleOutput, message, type) {
        const paragraph = document.createElement('p');
        paragraph.textContent = message;
        paragraph.className = type;
        consoleOutput.appendChild(paragraph);
    }

    // Limpiar editor de código
    clearCode() {
        const codeEditor = document.getElementById('codeEditor');
        const consoleOutput = document.getElementById('consoleOutput');
        
        if (codeEditor) codeEditor.value = '';
        if (consoleOutput) {
            consoleOutput.innerHTML = '<p class="console-placeholder">Aquí verás el resultado o los mensajes de error de tu código.</p>';
        }
    }

    // Mostrar alerta
    showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            border-radius: 5px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
        `;

        // Colores BugBuddy
        const colors = {
            success: '#39ff14',
            error: '#ff4757',
            warning: '#ffa502',
            info: '#931fff'
        };

        alertDiv.style.backgroundColor = colors[type] || colors.info;
        alertDiv.style.color = type === 'success' || type === 'warning' ? '#0f0f1a' : '#ffffff';
        alertDiv.textContent = message;

        document.body.appendChild(alertDiv);

        setTimeout(() => {
            alertDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => alertDiv.remove(), 300);
        }, 3000);
    }

    // Exportar datos a archivo JSON (respaldo manual)
    exportData() {
        const data = {
            students: this.students,
            metadata: {
                created: new Date().toISOString().split('T')[0],
                lastUpdated: new Date().toISOString(),
                version: "1.0"
            }
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'bugBuddy_backup_' + new Date().toISOString().split('T')[0] + '.json';
        link.click();

        URL.revokeObjectURL(url);
        this.showAlert('Respaldo del progreso descargado.', 'success');
    }

    // Importar datos desde archivo JSON
    importData(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => this.processImportedData(e.target.result);
        reader.readAsText(file);
    }

    // Valida el respaldo importado y actualiza el progreso mostrado.
    processImportedData(fileContent) {
        try {
            const data = JSON.parse(fileContent);
            if (data.students && Array.isArray(data.students)) {
                this.students = data.students;
                this.saveData();
                this.renderStudents();
                this.updateStats();
                this.showAlert('Progreso restaurado desde el respaldo.', 'success');
            } else {
                this.showAlert('El archivo no contiene una lista de estudiantes con un formato válido.', 'error');
            }
        } catch (error) {
            this.showAlert('No se pudo leer el respaldo. Comprueba que sea un archivo JSON válido.', 'error');
        }
    }

    // Limpiar todos los datos (localStorage)
    clearAllData() {
        if (confirm('¿Quieres borrar todo el progreso guardado en este navegador? Esta acción no se puede deshacer.')) {
            localStorage.removeItem(this.localStorageKey);
            this.students = [];
            this.renderStudents();
            this.updateStats();
            this.showAlert('Se borraron todos los registros de progreso.', 'warning');
        }
    }

    // Utilidades
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    capitalizeFirst(text) {
        return text.charAt(0).toUpperCase() + text.slice(1);
    }
}

// Inicializar la aplicación cuando el DOM esté listo
let studentManager;
document.addEventListener('DOMContentLoaded', () => {
    studentManager = new StudentManager();
    
    // Agregar animaciones CSS dinámicamente
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
});
