document.addEventListener('DOMContentLoaded', function() {
    // Variáveis globais
    let sleepRecords = [];
    let currentDate = new Date();
    let sleepStartTime = null;
    let sleepChart = null;
    
    // Elementos DOM
    const startSleepBtn = document.getElementById('start-sleep');
    const endSleepBtn = document.getElementById('end-sleep');
    const addManualBtn = document.getElementById('add-manual');
    const sleepDurationEl = document.getElementById('sleep-duration');
    const sleepQualityEl = document.getElementById('sleep-quality');
    const sleepDeepEl = document.getElementById('sleep-deep');
    const sleepWakeupsEl = document.getElementById('sleep-wakeups');
    const currentDateEl = document.getElementById('current-date');
    const prevDayBtn = document.getElementById('prev-day');
    const nextDayBtn = document.getElementById('next-day');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const sleepHistoryEl = document.getElementById('sleep-history');
    const manualSleepModal = document.getElementById('manual-sleep-modal');
    const closeModalBtn = document.querySelector('.close-modal');
    const manualSleepForm = document.getElementById('manual-sleep-form');
    const sleepChartCtx = document.getElementById('sleep-chart').getContext('2d');
    
    
    // Inicialização
    loadSleepRecords();
    updateDateDisplay();
    renderSleepHistory();
    initSleepChart();
    setupFormDates();
    
    // Event Listeners
    startSleepBtn.addEventListener('click', startSleepTracking);
    endSleepBtn.addEventListener('click', endSleepTracking);
    addManualBtn.addEventListener('click', showManualModal);
    prevDayBtn.addEventListener('click', goToPreviousDay);
    nextDayBtn.addEventListener('click', goToNextDay);
    filterBtns.forEach(btn => btn.addEventListener('click', changeFilter));
    closeModalBtn.addEventListener('click', hideManualModal);
    manualSleepForm.addEventListener('submit', addManualSleepRecord);
    
    // Funções
    function loadSleepRecords() {
        const savedRecords = localStorage.getItem('sleepRecords');
        if (savedRecords) {
            sleepRecords = JSON.parse(savedRecords);
        }
    }
    
    function saveSleepRecords() {
        localStorage.setItem('sleepRecords', JSON.stringify(sleepRecords));
    }
    
    function startSleepTracking() {
        sleepStartTime = new Date();
        startSleepBtn.disabled = true;
        endSleepBtn.disabled = false;
        startSleepBtn.classList.add('active');
        
        // Mostrar notificação (opcional)
        showNotification('Sono iniciado', 'Seu sono está sendo monitorado agora.');
    }
    
    function endSleepTracking() {
        if (!sleepStartTime) return;
        
        const sleepEndTime = new Date();
        const durationMs = sleepEndTime - sleepStartTime;
        const durationHours = Math.floor(durationMs / (1000 * 60 * 60));
        const durationMinutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
        
        // Simular qualidade do sono (em uma aplicação real, isso viria de sensores)
        const quality = Math.floor(Math.random() * 5) + 6; // 6-10
        const deepSleepPercent = Math.floor(Math.random() * 30) + 20; // 20-50%
        const wakeups = Math.floor(Math.random() * 3); // 0-2
        
        const newRecord = {
            id: Date.now(),
            date: sleepStartTime.toISOString().split('T')[0],
            startTime: sleepStartTime.toISOString(),
            endTime: sleepEndTime.toISOString(),
            duration: durationMs,
            quality,
            deepSleepPercent,
            wakeups,
            notes: ''
        };
        
        sleepRecords.push(newRecord);
        saveSleepRecords();
        
        // Resetar controles
        sleepStartTime = null;
        startSleepBtn.disabled = false;
        endSleepBtn.disabled = true;
        startSleepBtn.classList.remove('active');
        
        // Atualizar UI
        updateSleepStats(newRecord);
        renderSleepHistory();
        updateSleepChart();
        
        // Mostrar resumo
        showNotification('Sono registrado', 
            `Você dormiu por ${durationHours}h ${durationMinutes}m. Qualidade: ${quality}/10`);
    }
    
    function updateSleepStats(record) {
        if (!record) {
            sleepDurationEl.textContent = '--:--';
            sleepQualityEl.textContent = '--';
            sleepDeepEl.textContent = '--%';
            sleepWakeupsEl.textContent = '--';
            return;
        }
        
        const durationHours = Math.floor(record.duration / (1000 * 60 * 60));
        const durationMinutes = Math.floor((record.duration % (1000 * 60 * 60)) / (1000 * 60));
        
        sleepDurationEl.textContent = `${durationHours}h ${durationMinutes}m`;
        sleepQualityEl.textContent = `${record.quality}/10`;
        sleepDeepEl.textContent = `${record.deepSleepPercent}%`;
        sleepWakeupsEl.textContent = record.wakeups;
    }
    
    function showManualModal() {
        manualSleepModal.style.display = 'flex';
    }
    
    function hideManualModal() {
        manualSleepModal.style.display = 'none';
    }
    
    function addManualSleepRecord(e) {
        e.preventDefault();
        
        const date = document.getElementById('sleep-date').value;
        const sleepTime = document.getElementById('sleep-time').value;
        const wakeTime = document.getElementById('wake-time').value;
        const quality = parseInt(document.getElementById('sleep-quality-input').value);
        const notes = document.getElementById('sleep-notes').value;
        
        if (!date || !sleepTime || !wakeTime || isNaN(quality)) {
            alert('Preencha todos os campos obrigatórios!');
            return;
        }
        
        // Calcular duração
        const startDateTime = new Date(`${date}T${sleepTime}`);
        const endDateTime = new Date(`${date}T${wakeTime}`);
        
        // Ajuste para casos em que acordou no dia seguinte
        if (endDateTime < startDateTime) {
            endDateTime.setDate(endDateTime.getDate() + 1);
        }
        
        const durationMs = endDateTime - startDateTime;
        const deepSleepPercent = Math.floor(Math.random() * 30) + 20; // 20-50%
        const wakeups = Math.floor(Math.random() * 3); // 0-2
        
        const newRecord = {
            id: Date.now(),
            date,
            startTime: startDateTime.toISOString(),
            endTime: endDateTime.toISOString(),
            duration: durationMs,
            quality,
            deepSleepPercent,
            wakeups,
            notes
        };
        
        sleepRecords.push(newRecord);
        saveSleepRecords();
        
        // Resetar formulário
        manualSleepForm.reset();
        setupFormDates();
        hideManualModal();
        
        // Atualizar UI
        renderSleepHistory();
        updateSleepChart();
        
        showNotification('Registro adicionado', 'Seu sono foi registrado com sucesso!');
    }
    
    function renderSleepHistory(filter = 'week') {
        let filteredRecords = [...sleepRecords];
        
        // Aplicar filtro
        const now = new Date();
        if (filter === 'week') {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - now.getDay()); // Domingo da semana atual
            filteredRecords = filteredRecords.filter(record => new Date(record.date) >= weekStart);
        } else if (filter === 'month') {
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
            filteredRecords = filteredRecords.filter(record => new Date(record.date) >= monthStart);
        }
        
        // Ordenar por data (mais recente primeiro)
        filteredRecords.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        // Renderizar
        sleepHistoryEl.innerHTML = '';
        
        if (filteredRecords.length === 0) {
            sleepHistoryEl.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-cloud-moon"></i>
                    <p>Nenhum registro de sono encontrado</p>
                </div>
            `;
            return;
        }
        
        filteredRecords.forEach(record => {
            const durationHours = Math.floor(record.duration / (1000 * 60 * 60));
            const durationMinutes = Math.floor((record.duration % (1000 * 60 * 60)) / (1000 * 60));
            
            const recordEl = document.createElement('div');
            recordEl.className = 'sleep-record';
            recordEl.innerHTML = `
                <div class="sleep-record-info">
                    <div class="sleep-record-date">${formatDisplayDate(record.date)}</div>
                    <div class="sleep-record-details">
                        <span>${durationHours}h ${durationMinutes}m</span>
                        <span>Qualidade: ${record.quality}/10</span>
                        <span>Profundo: ${record.deepSleepPercent}%</span>
                    </div>
                </div>
                <div class="sleep-record-actions">
                    <button class="action-btn edit" data-id="${record.id}">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" data-id="${record.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
            
            sleepHistoryEl.appendChild(recordEl);
        });
        
        // Adicionar event listeners aos botões
        document.querySelectorAll('.action-btn.delete').forEach(btn => {
            btn.addEventListener('click', deleteSleepRecord);
        });
        
        document.querySelectorAll('.action-btn.edit').forEach(btn => {
            btn.addEventListener('click', editSleepRecord);
        });
    }
    
    function deleteSleepRecord(e) {
        const id = parseInt(e.currentTarget.dataset.id);
        sleepRecords = sleepRecords.filter(record => record.id !== id);
        saveSleepRecords();
        renderSleepHistory();
        updateSleepChart();
        
        showNotification('Registro removido', 'O registro de sono foi deletado.');
    }
    
    function editSleepRecord(e) {
        const id = parseInt(e.currentTarget.dataset.id);
        const record = sleepRecords.find(r => r.id === id);
        
        if (record) {
            // Preencher formulário
            document.getElementById('sleep-date').value = record.date;
            
            const startTime = new Date(record.startTime);
            document.getElementById('sleep-time').value = 
                `${String(startTime.getHours()).padStart(2, '0')}:${String(startTime.getMinutes()).padStart(2, '0')}`;
            
            const endTime = new Date(record.endTime);
            document.getElementById('wake-time').value = 
                `${String(endTime.getHours()).padStart(2, '0')}:${String(endTime.getMinutes()).padStart(2, '0')}`;
            
            document.getElementById('sleep-quality-input').value = record.quality;
            document.getElementById('sleep-notes').value = record.notes || '';
            
            // Remover o registro atual (será readicionado ao submeter)
            sleepRecords = sleepRecords.filter(r => r.id !== id);
            
            // Mostrar modal
            showManualModal();
        }
    }
    
    function changeFilter(e) {
        const filter = e.currentTarget.dataset.range;
        
        filterBtns.forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        renderSleepHistory(filter);
    }
    
    function goToPreviousDay() {
        currentDate.setDate(currentDate.getDate() - 1);
        updateDateDisplay();
        updateDailyStats();
    }
    
    function goToNextDay() {
        currentDate.setDate(currentDate.getDate() + 1);
        
        // Não permitir navegar para dias futuros
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (currentDate > today) {
            currentDate = new Date(today);
        }
        
        updateDateDisplay();
        updateDailyStats();
    }
    
    function updateDateDisplay() {
        const options = { weekday: 'long', day: 'numeric', month: 'long' };
        currentDateEl.textContent = currentDate.toLocaleDateString('pt-BR', options);
    }
    
    function updateDailyStats() {
        const dateStr = currentDate.toISOString().split('T')[0];
        const todaysRecord = sleepRecords.find(record => record.date === dateStr);
        
        updateSleepStats(todaysRecord);
    }
    
    function initSleepChart() {
        sleepChart = new Chart(sleepChartCtx, {
            type: 'bar',
            data: {
                labels: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
                datasets: [{
                    label: 'Horas de Sono',
                    data: [0, 0, 0, 0, 0, 0, 0],
                    backgroundColor: '#4a6fa5',
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Horas'
                        }
                    },
                    x: {
                        title: {
                            display: true,
                            text: 'Dias da Semana'
                        }
                    }
                }
            }
        });
        
        updateSleepChart();
    }
    
    function updateSleepChart() {
        if (!sleepChart) return;
        
        // Agrupar por dia da semana
        const weekData = [0, 0, 0, 0, 0, 0, 0];
        const weekCount = [0, 0, 0, 0, 0, 0, 0];
        
        sleepRecords.forEach(record => {
            const date = new Date(record.date);
            const day = date.getDay(); // 0 (domingo) a 6 (sábado)
            const hours = record.duration / (1000 * 60 * 60);
            
            weekData[day] += hours;
            weekCount[day]++;
        });
        
        // Calcular média
        for (let i = 0; i < 7; i++) {
            if (weekCount[i] > 0) {
                weekData[i] = weekData[i] / weekCount[i];
            }
        }
        
        sleepChart.data.datasets[0].data = weekData;
        sleepChart.update();
    }
    
    function setupFormDates() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('sleep-date').value = today;
        document.getElementById('sleep-date').max = today;
    }
    
    function formatDisplayDate(dateStr) {
        const date = new Date(dateStr);
        const options = { weekday: 'short', day: 'numeric', month: 'short' };
        return date.toLocaleDateString('pt-BR', options);
    }
    
    function showNotification(title, message) {
        // Em uma aplicação real, você poderia usar a API de Notificações
        // ou um sistema de toast mais sofisticado
        console.log(`${title}: ${message}`);
        alert(`${title}\n${message}`);
    }

    document.getElementById('logout')?.addEventListener('click', function(e) {
        e.preventDefault();
        
     
            localStorage.removeItem('alimentacao');
            localStorage.removeItem('token');
            sessionStorage.clear();
            window.location.href = '/html/dashboard.html';
    });

    function saveSleepData() {
        const today = new Date().toISOString().split('T')[0];
        const todaysSleep = sleepRecords.filter(record => record.date === today);
        
        const totalMinutes = todaysSleep.reduce((sum, record) => sum + (record.duration / (1000 * 60)), 0);
        const avgQuality = todaysSleep.length > 0 ? 
            todaysSleep.reduce((sum, record) => sum + record.quality, 0) / todaysSleep.length : 0;
        const avgDeepSleep = todaysSleep.length > 0 ? 
            todaysSleep.reduce((sum, record) => sum + record.deepSleepPercent, 0) / todaysSleep.length : 0;
        
        const sleepData = {
            duration: totalMinutes,
            quality: Math.round(avgQuality),
            deepSleep: Math.round(avgDeepSleep),
            goal: 8 // 8 horas de sono
        };
        
        localStorage.setItem('sleepData', JSON.stringify(sleepData));
        window.dispatchEvent(new Event('storage'));
    }
    
   
});