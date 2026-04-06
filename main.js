document.addEventListener('DOMContentLoaded', () => {
    // ---------- ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ----------
    let currentStep = 1;
    const totalSteps = 4;
    const form = document.getElementById('vacancyForm');
    
    // Элементы шагов
    const steps = document.querySelectorAll('.form-step');
    
    // Функция показа шага
    function showStep(step) {
        steps.forEach((el, idx) => {
            el.classList.remove('active-step');
            if (idx === step-1) el.classList.add('active-step');
        });
        currentStep = step;
        updatePreview();
    }
    
    // Обновление превью (название вакансии)
    function updatePreview() {
        const title = document.getElementById('vacancyTitle').value;
        const previewSpan = document.getElementById('previewTitle');
        if (previewSpan) previewSpan.innerText = title || 'Не указано';
    }
    
    // Валидация шага 1 (название вакансии)
    function validateStep1() {
        const titleInput = document.getElementById('vacancyTitle');
        const errorDiv = document.getElementById('titleError');
        const value = titleInput.value.trim();
        
        if (value.length < 5 || value === '') {
            titleInput.classList.add('error-border');
            errorDiv.innerText = 'Необходимо указать название вакансии (минимум 5 символов)';
            errorDiv.classList.add('show');
            return false;
        } else {
            titleInput.classList.remove('error-border');
            errorDiv.classList.remove('show');
            return true;
        }
    }
    
    // Валидация шага 2 (можно расширить)
    function validateStep2() {
        // Для демо всегда true, но можно проверить занятость
        return true;
    }
    
    function validateStep3() {
        return true; // Теги не обязательны
    }
    
    // Обработчики кнопок "Далее"
    document.querySelectorAll('.btn-next').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (currentStep === 1) {
                if (validateStep1()) {
                    showStep(2);
                }
            } else if (currentStep === 2) {
                if (validateStep2()) showStep(3);
            } else if (currentStep === 3) {
                if (validateStep3()) showStep(4);
            }
        });
    });
    
    // Кнопки "Назад"
    document.querySelectorAll('.btn-back-step').forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep > 1) showStep(currentStep - 1);
        });
    });
    
    // ---------- ОЧИСТКА ПОЛЕЙ (КРЕСТИК) ----------
    document.querySelectorAll('.clear-icon').forEach(icon => {
        icon.addEventListener('click', (e) => {
            const targetId = icon.getAttribute('data-target');
            if (targetId) {
                const input = document.getElementById(targetId);
                if (input) {
                    input.value = '';
                    input.focus();
                    // Убираем ошибку если это поле названия
                    if (targetId === 'vacancyTitle') {
                        input.classList.remove('error-border');
                        document.getElementById('titleError').classList.remove('show');
                    }
                }
            }
            e.stopPropagation();
        });
    });
    
    // ---------- ПОДСКАЗКИ В ПОЛЯХ (placeholder не пропадает при фокусе, пропадает при вводе) ----------
    // По условию: подсказка не пропадает при нажатии, пропадает при вводе контента.
    // Простая реализация через placeholder + событие input
    const inputsWithHint = document.querySelectorAll('.form-input');
    inputsWithHint.forEach(input => {
        // Запоминаем оригинальный placeholder
        const originalPlaceholder = input.getAttribute('placeholder') || '';
        input.addEventListener('focus', () => {
            // Ничего не делаем, placeholder остается
        });
        input.addEventListener('input', (e) => {
            if (input.value.length > 0) {
                input.setAttribute('placeholder', '');
            } else {
                input.setAttribute('placeholder', originalPlaceholder);
            }
        });
    });
    
    // ---------- ФУНКЦИОНАЛ ТЕГОВ (Условия, Требования, Обязанности) ----------
    function addTag(inputId, containerId, value) {
        if (!value.trim()) return;
        const container = document.getElementById(containerId);
        if (!container) return;
        
        const tag = document.createElement('div');
        tag.className = 'tag';
        tag.innerHTML = `${escapeHtml(value)} <span class="remove-tag">✕</span>`;
        tag.querySelector('.remove-tag').addEventListener('click', () => tag.remove());
        container.appendChild(tag);
    }
    
    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    document.querySelectorAll('.add-tag-icon').forEach(icon => {
        icon.addEventListener('click', (e) => {
            const targetId = icon.getAttribute('data-target');
            const tagListId = icon.getAttribute('data-tag-list');
            const input = document.getElementById(targetId);
            if (input && input.value.trim()) {
                addTag(targetId, tagListId, input.value.trim());
                input.value = '';
                input.focus();
            }
        });
    });
    
    // ---------- ДНИ РАБОТЫ (ЧЕКБОКСЫ -> ТЕГИ) ----------
    const daysCheckboxes = document.querySelectorAll('#daysCheckboxGroup input');
    const daysTagsContainer = document.getElementById('daysTagsList');
    
    function updateDaysTags() {
        daysTagsContainer.innerHTML = '';
        const selected = Array.from(daysCheckboxes).filter(cb => cb.checked).map(cb => cb.value);
        selected.forEach(day => {
            const tag = document.createElement('div');
            tag.className = 'tag';
            tag.innerHTML = `${day} <span class="remove-tag">✕</span>`;
            tag.querySelector('.remove-tag').addEventListener('click', () => {
                const correspondingCb = Array.from(daysCheckboxes).find(cb => cb.value === day);
                if (correspondingCb) correspondingCb.checked = false;
                tag.remove();
            });
            daysTagsContainer.appendChild(tag);
        });
    }
    
    daysCheckboxes.forEach(cb => {
        cb.addEventListener('change', updateDaysTags);
    });
    
    // ---------- КАСТОМНЫЙ СЕЛЕКТ ДЛЯ ВРЕМЕНИ (00:00 - 23:00) ----------
    function generateTimeOptions(start, end, defaultVal) {
        const options = [];
        for (let i = start; i <= end; i++) {
            const hour = i.toString().padStart(2, '0');
            options.push(`${hour}:00`);
        }
        return options;
    }
    
    const allTimes = generateTimeOptions(0, 23, '07:00');
    const timeFromSelect = document.getElementById('timeFromSelect');
    const timeToSelect = document.getElementById('timeToSelect');
    
    function populateCustomSelect(selectWrapper, optionsArray, defaultText) {
        const triggerSpan = selectWrapper.querySelector('.custom-select-trigger span');
        const optionsContainer = selectWrapper.querySelector('.custom-options');
        optionsContainer.innerHTML = '';
        optionsArray.forEach(opt => {
            const optDiv = document.createElement('div');
            optDiv.className = 'custom-option';
            optDiv.innerText = opt;
            optDiv.addEventListener('click', () => {
                triggerSpan.innerText = opt;
                optionsContainer.classList.remove('open');
            });
            optionsContainer.appendChild(optDiv);
        });
        triggerSpan.innerText = defaultText;
        
        const trigger = selectWrapper.querySelector('.custom-select-trigger');
        trigger.addEventListener('click', (e) => {
            document.querySelectorAll('.custom-options').forEach(opt => {
                if (opt !== optionsContainer) opt.classList.remove('open');
            });
            optionsContainer.classList.toggle('open');
            e.stopPropagation();
        });
    }
    
    if (timeFromSelect && timeToSelect) {
        populateCustomSelect(timeFromSelect, allTimes, '07:00');
        populateCustomSelect(timeToSelect, allTimes, '16:00');
    }
    
    // Закрытие кастомных селектов при клике вне
    document.addEventListener('click', () => {
        document.querySelectorAll('.custom-options').forEach(opt => opt.classList.remove('open'));
    });
    
    // ---------- МОБИЛЬНЫЙ ПОПАП ДЛЯ СЕЛЕКТОВ ----------
    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const modal = document.getElementById('mobileModal');
    const modalOptionsList = document.querySelector('.modal-options-list');
    const closeModalBtn = document.querySelector('.close-modal');
    
    let activeSelectElement = null;
    let activeSelectOptions = [];
    
    if (isMobile) {
        // Заменяем все десктопные селекты на мобильные триггеры
        const desktopSelects = document.querySelectorAll('.select-desktop select');
        desktopSelects.forEach(select => {
            const wrapper = select.closest('.input-wrapper');
            const triggerDiv = document.createElement('div');
            triggerDiv.className = 'mobile-select-trigger';
            triggerDiv.style.cssText = 'background:white; border:1px solid #d1d5db; border-radius:12px; padding:12px 16px; cursor:pointer; display:flex; justify-content:space-between;';
            const currentVal = select.options[select.selectedIndex]?.text || 'Выберите';
            triggerDiv.innerHTML = `<span>${currentVal}</span> <i class="fas fa-chevron-down"></i>`;
            select.style.display = 'none';
            wrapper.insertBefore(triggerDiv, select.nextSibling);
            
            triggerDiv.addEventListener('click', () => {
                activeSelectElement = select;
                activeSelectOptions = Array.from(select.options).filter(opt => opt.value !== "").map(opt => ({value: opt.value, text: opt.text}));
                renderModalOptions(activeSelectOptions);
                modal.style.display = 'flex';
            });
            
            select.addEventListener('change', () => {
                const newText = select.options[select.selectedIndex]?.text || 'Выберите';
                triggerDiv.querySelector('span').innerText = newText;
            });
        });
    }
    
    function renderModalOptions(options) {
        modalOptionsList.innerHTML = '';
        options.forEach(opt => {
            const div = document.createElement('div');
            div.className = 'modal-option';
            div.innerText = opt.text;
            div.addEventListener('click', () => {
                if (activeSelectElement) {
                    activeSelectElement.value = opt.value;
                    const event = new Event('change', { bubbles: true });
                    activeSelectElement.dispatchEvent(event);
                    // Обновляем текст триггера
                    const wrapper = activeSelectElement.closest('.input-wrapper');
                    const trigger = wrapper.querySelector('.mobile-select-trigger');
                    if (trigger) trigger.querySelector('span').innerText = opt.text;
                }
                modal.style.display = 'none';
            });
            modalOptionsList.appendChild(div);
        });
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => modal.style.display = 'none');
    }
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.style.display = 'none';
    });
    
    // ---------- ВЫВОД ПОДСКАЗКИ ДЛЯ ПОЛЯ "НАЗВАНИЕ ВАКАНСИИ" ИЗ JS ЗАГЛУШКИ ----------
    const titleField = document.getElementById('vacancyTitle');
    const titleTooltip = () => {
        // Создаем всплывающую подсказку динамически при фокусе (пример)
        titleField.addEventListener('focus', () => {
            // Можно вывести alert, но лучше создать ненавязчивый тост
            const toast = document.createElement('div');
            toast.innerText = 'Совет: Добавьте ключевые навыки в название';
            toast.style.cssText = 'position:fixed; bottom:20px; left:20px; background:#333; color:white; padding:8px 16px; border-radius:40px; font-size:13px; z-index:1000;';
            document.body.appendChild(toast);
            setTimeout(() => toast.remove(), 3000);
        });
    };
    titleTooltip();
    
    // Инициализация превью
    updatePreview();
});