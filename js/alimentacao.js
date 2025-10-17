document.addEventListener('DOMContentLoaded', function() {
    // Variáveis globais
    let currentDate = new Date();
    let waterIntake = 0;
    const waterGoal = 2000;
    const calorieGoal = 2000;
    const macroGoals = {
        protein: 0.3,   // 30%
        carbs: 0.5,      // 50%
        fat: 0.2         // 20%
    };
    
    // Dados de alimentos por refeição
    const foodData = {
        breakfast: [],
        lunch: [],
        dinner: [],
        snacks: []
    };
    
    // Elementos do DOM
    const currentDateElement = document.getElementById('current-date');
    const prevDayBtn = document.getElementById('prev-day');
    const nextDayBtn = document.getElementById('next-day');
    const waterCountElement = document.getElementById('water-count');
    const waterGoalElement = document.getElementById('water-goal');
    const increaseWaterBtn = document.getElementById('increase-water');
    const decreaseWaterBtn = document.getElementById('decrease-water');
    const modal = document.getElementById('food-modal');
    const closeBtn = document.querySelector('.close-btn');
    const foodForm = document.getElementById('food-form');
    const quickAddBtns = document.querySelectorAll('.quick-btn');
    const addFoodBtns = document.querySelectorAll('.add-food-btn');
    
    // Elementos de resumo nutricional
    const totalCaloriesElement = document.getElementById('total-calories');
    const totalProteinElement = document.getElementById('total-protein');
    const totalCarbsElement = document.getElementById('total-carbs');
    const totalFatElement = document.getElementById('total-fat');
    
    // Barras de progresso
    const caloriesBar = document.getElementById('calories-bar');
    const proteinBar = document.getElementById('protein-bar');
    const carbsBar = document.getElementById('carbs-bar');
    const fatBar = document.getElementById('fat-bar');
    const waterBar = document.querySelector('.water-progress .progress-bar');
    
    // Inicialização
    updateDateDisplay();
    updateWaterDisplay();
    updateNutritionSummary();
    
    // Event Listeners
    prevDayBtn.addEventListener('click', goToPreviousDay);
    nextDayBtn.addEventListener('click', goToNextDay);
    increaseWaterBtn.addEventListener('click', increaseWater);
    decreaseWaterBtn.addEventListener('click', decreaseWater);
    closeBtn.addEventListener('click', closeModal);
    foodForm.addEventListener('submit', handleFoodSubmit);
    
    // Adicionar alimento - abrir modal
    addFoodBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const mealType = this.getAttribute('data-meal');
            document.getElementById('current-meal').value = mealType;
            openModal();
        });
    });
    
    // Adição rápida de alimentos
    quickAddBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const mealType = prompt("Para qual refeição?", "breakfast,lunch,dinner,snacks");
            if (mealType && ['breakfast', 'lunch', 'dinner', 'snacks'].includes(mealType)) {
                addFoodItem(
                    mealType,
                    this.getAttribute('data-food'),
                    parseInt(this.getAttribute('data-grams')),
                    parseInt(this.getAttribute('data-calories')),
                    parseFloat(this.getAttribute('data-carbs')),
                    parseFloat(this.getAttribute('data-protein')),
                    parseFloat(this.getAttribute('data-fat'))
                );
                updateNutritionSummary();
            }
        });
    });
    
    // Funções de data
    function updateDateDisplay() {
        const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
        currentDateElement.textContent = currentDate.toLocaleDateString('pt-BR', options);
        // Aqui você carregaria os dados para a data atual
        // loadDataForDate(currentDate);
    }
    
    function goToPreviousDay() {
        currentDate.setDate(currentDate.getDate() - 1);
        updateDateDisplay();
    }
    
    function goToNextDay() {
        currentDate.setDate(currentDate.getDate() + 1);
        updateDateDisplay();
    }
    
    // Funções de hidratação
    function updateWaterDisplay() {
        waterCountElement.textContent = waterIntake;
        waterGoalElement.textContent = waterGoal;
        
        // Atualizar barra de progresso
        const waterPercentage = Math.min((waterIntake / waterGoal) * 100, 100);
        waterBar.style.setProperty('--progress-width', `${waterPercentage}%`);
    }
    
    function increaseWater() {
        waterIntake += 250;
        if (waterIntake > waterGoal) waterIntake = waterGoal;
        updateWaterDisplay();
    }
    
    function decreaseWater() {
        waterIntake -= 250;
        if (waterIntake < 0) waterIntake = 0;
        updateWaterDisplay();
    }
    
    // Funções do modal
    function openModal() {
        modal.style.display = 'block';
        document.getElementById('food-name').focus();
    }
    
    function closeModal() {
        modal.style.display = 'none';
        foodForm.reset();
    }
    
    // Funções de alimentos
    function handleFoodSubmit(e) {
        e.preventDefault();
        
        const mealType = document.getElementById('current-meal').value;
        const foodName = document.getElementById('food-name').value;
        const grams = parseInt(document.getElementById('food-grams').value);
        const calories = parseInt(document.getElementById('food-calories').value);
        const protein = parseFloat(document.getElementById('food-protein').value);
        const carbs = parseFloat(document.getElementById('food-carbs').value);
        const fat = parseFloat(document.getElementById('food-fat').value);
        
        addFoodItem(mealType, foodName, grams, calories, carbs, protein, fat);
        
        closeModal();
        updateNutritionSummary();
    }
    
    function addFoodItem(mealType, name, grams, calories, carbs, protein, fat) {
        const foodItem = {
            id: Date.now(),
            name,
            grams,
            calories,
            carbs,
            protein,
            fat,
            date: currentDate.toISOString().split('T')[0]
        };
        
        foodData[mealType].push(foodItem);
        renderFoodList(mealType);
    }
    
    function renderFoodList(mealType) {
        const listElement = document.getElementById(`${mealType}-list`);
        const items = foodData[mealType];
        
        if (items.length === 0) {
            listElement.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-utensils"></i>
                    <p>Nenhum alimento registrado</p>
                </div>
            `;
            return;
        }
        
        listElement.innerHTML = '';
        
        items.forEach(item => {
            const foodElement = document.createElement('div');
            foodElement.className = 'food-item';
            foodElement.innerHTML = `
                <div class="food-info">
                    <div class="food-name">${item.name} (${item.grams}g)</div>
                    <div class="food-details">
                        <span>${item.calories} kcal</span>
                        <span>P: ${item.protein}g</span>
                        <span>C: ${item.carbs}g</span>
                        <span>G: ${item.fat}g</span>
                    </div>
                </div>
                <div class="food-actions">
                    <button class="action-btn edit-btn" data-id="${item.id}"><i class="fas fa-edit"></i></button>
                    <button class="action-btn delete-btn" data-id="${item.id}"><i class="fas fa-trash"></i></button>
                </div>
            `;
            
            listElement.appendChild(foodElement);
        });
        
        // Adicionar event listeners para os botões de ação
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                deleteFoodItem(mealType, id);
            });
        });
        
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.getAttribute('data-id'));
                editFoodItem(mealType, id);
            });
        });
    }
    
    function deleteFoodItem(mealType, id) {
        foodData[mealType] = foodData[mealType].filter(item => item.id !== id);
        renderFoodList(mealType);
        updateNutritionSummary();
    }
    
    function editFoodItem(mealType, id) {
        const item = foodData[mealType].find(item => item.id === id);
        if (!item) return;
        
        document.getElementById('current-meal').value = mealType;
        document.getElementById('food-name').value = item.name;
        document.getElementById('food-grams').value = item.grams;
        document.getElementById('food-calories').value = item.calories;
        document.getElementById('food-protein').value = item.protein;
        document.getElementById('food-carbs').value = item.carbs;
        document.getElementById('food-fat').value = item.fat;
        
        openModal();
        
        // Remover o item antigo após edição
        foodForm.addEventListener('submit', function handler(e) {
            e.preventDefault();
            deleteFoodItem(mealType, id);
            foodForm.removeEventListener('submit', handler);
        }, { once: true });
    }
    
    // Resumo nutricional
    function updateNutritionSummary() {
        const totals = calculateTotals();
        
        // Atualizar valores totais
        totalCaloriesElement.textContent = totals.calories;
        totalProteinElement.textContent = `${totals.protein}g`;
        totalCarbsElement.textContent = `${totals.carbs}g`;
        totalFatElement.textContent = `${totals.fat}g`;
        
        // Atualizar barras de progresso
        updateProgressBar(caloriesBar, totals.calories / calorieGoal);
        
        const totalMacros = totals.protein + totals.carbs + totals.fat;
        if (totalMacros > 0) {
            updateProgressBar(proteinBar, totals.protein / totalMacros / macroGoals.protein);
            updateProgressBar(carbsBar, totals.carbs / totalMacros / macroGoals.carbs);
            updateProgressBar(fatBar, totals.fat / totalMacros / macroGoals.fat);
        } else {
            updateProgressBar(proteinBar, 0);
            updateProgressBar(carbsBar, 0);
            updateProgressBar(fatBar, 0);
        }
    }
    
    function calculateTotals() {
        const totals = {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0
        };
        
        // Somar todos os alimentos de todas as refeições
        for (const mealType in foodData) {
            foodData[mealType].forEach(item => {
                totals.calories += item.calories;
                totals.protein += item.protein;
                totals.carbs += item.carbs;
                totals.fat += item.fat;
            });
        }
        
        return totals;
    }
    
    function updateProgressBar(barElement, percentage) {
        const width = Math.min(percentage * 100, 100);
        barElement.style.width = `${width}%`;
    }
    
    // Fechar modal ao clicar fora
    window.addEventListener('click', function(event) {
        if (event.target === modal) {
            closeModal();
        }
    });
});