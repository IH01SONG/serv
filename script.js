class AchievementApp {
    constructor() {
        this.achievements = this.loadAchievements();
        this.currentScreen = 'main';
        this.currentDate = new Date();
        this.selectedDate = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.updateUI();
        this.showScreen('main');
    }

    bindEvents() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const screen = e.currentTarget.dataset.screen;
                this.showScreen(screen);
            });
        });

        // Add achievement button
        document.getElementById('add-btn').addEventListener('click', () => {
            this.showAddModal();
        });

        // Modal events
        document.getElementById('modal-overlay').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) this.hideModal();
        });

        document.getElementById('modal-close').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('cancel-btn').addEventListener('click', () => {
            this.hideModal();
        });

        document.getElementById('save-btn').addEventListener('click', () => {
            this.saveAchievement();
        });

        // Input events
        document.getElementById('achievement-input').addEventListener('input', (e) => {
            this.updateCharCount(e.target.value);
            this.toggleSaveButton();
        });

        document.getElementById('achievement-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                this.saveAchievement();
            }
        });

        // Calendar navigation
        document.getElementById('prev-month').addEventListener('click', () => {
            this.navigateMonth(-1);
        });

        document.getElementById('next-month').addEventListener('click', () => {
            this.navigateMonth(1);
        });

        // Search
        document.getElementById('search-input').addEventListener('input', (e) => {
            this.performSearch(e.target.value);
        });

        document.getElementById('search-btn').addEventListener('click', () => {
            const query = document.getElementById('search-input').value;
            this.performSearch(query);
        });

        document.getElementById('search-input').addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.performSearch(e.target.value);
            }
        });

        // Prevent body scroll when modal is open
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.hideModal();
            }
        });
    }

    showScreen(screenName) {
        // Update nav
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-screen="${screenName}"]`).classList.add('active');

        // Update screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.querySelector(`.${screenName}-screen`).classList.add('active');

        this.currentScreen = screenName;

        // Update content based on screen
        if (screenName === 'main') {
            this.updateMainScreen();
        } else if (screenName === 'calendar') {
            this.updateCalendarScreen();
        } else if (screenName === 'search') {
            this.updateSearchScreen();
        }
    }

    updateMainScreen() {
        const today = this.formatDate(new Date());
        const todayAchievements = this.achievements[today] || [];

        // Update date and message
        document.getElementById('today-date').textContent = this.formatDisplayDate(new Date());
        document.getElementById('positive-message').textContent = this.getPositiveMessage();

        // Update achievements list
        this.renderAchievements(todayAchievements, 'achievements-list');
        
        // Show/hide empty state
        const emptyState = document.getElementById('empty-state');
        const achievementsList = document.getElementById('achievements-list');
        
        if (todayAchievements.length === 0) {
            emptyState.style.display = 'block';
            achievementsList.style.display = 'none';
        } else {
            emptyState.style.display = 'none';
            achievementsList.style.display = 'block';
        }
    }

    updateCalendarScreen() {
        document.getElementById('calendar-title').textContent = 
            `${this.currentDate.getFullYear()}년 ${this.currentDate.getMonth() + 1}월`;
        this.renderCalendar();
        this.updateSelectedDayInfo();
    }

    updateSearchScreen() {
        document.getElementById('search-input').value = '';
        this.showSearchEmpty();
    }

    showAddModal() {
        document.getElementById('modal-overlay').classList.add('active');
        document.getElementById('achievement-input').value = '';
        document.getElementById('achievement-input').focus();
        this.updateCharCount('');
        this.toggleSaveButton();
        document.body.style.overflow = 'hidden';
    }

    hideModal() {
        document.getElementById('modal-overlay').classList.remove('active');
        document.body.style.overflow = '';
    }

    saveAchievement() {
        const input = document.getElementById('achievement-input');
        const text = input.value.trim();
        
        if (!text) return;

        const today = this.formatDate(new Date());
        const now = new Date();
        const achievement = {
            id: Date.now(),
            text: text,
            time: now.toLocaleTimeString('ko-KR', { 
                hour: '2-digit', 
                minute: '2-digit' 
            }),
            timestamp: now.getTime()
        };

        if (!this.achievements[today]) {
            this.achievements[today] = [];
        }

        this.achievements[today].push(achievement);
        this.saveAchievements();
        
        this.hideModal();
        this.showSuccessMessage();
        this.updateUI();
        
        // Add glow effect to new achievement
        setTimeout(() => {
            const newItem = document.querySelector(`.achievement-item[data-id="${achievement.id}"]`);
            if (newItem) {
                newItem.classList.add('achievement-glow');
            }
        }, 100);
    }

    deleteAchievement(date, achievementId) {
        if (!this.achievements[date]) return;
        
        this.achievements[date] = this.achievements[date].filter(
            achievement => achievement.id !== achievementId
        );
        
        if (this.achievements[date].length === 0) {
            delete this.achievements[date];
        }
        
        this.saveAchievements();
        this.updateUI();
    }

    renderAchievements(achievements, containerId) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';

        achievements
            .sort((a, b) => b.timestamp - a.timestamp)
            .forEach(achievement => {
                const item = this.createAchievementElement(achievement);
                container.appendChild(item);
            });
    }

    createAchievementElement(achievement, showDate = false) {
        const item = document.createElement('li');
        item.className = 'achievement-item';
        item.dataset.id = achievement.id;

        const dateInfo = showDate ? 
            `<div class="achievement-date">${this.formatDisplayDate(new Date(achievement.timestamp))}</div>` : '';

        item.innerHTML = `
            <div class="achievement-check">✅</div>
            <div class="achievement-content">
                <div class="achievement-text">${this.escapeHtml(achievement.text)}</div>
                <div class="achievement-time">${achievement.time}</div>
                ${dateInfo}
            </div>
            <button class="achievement-delete" onclick="app.deleteAchievement('${this.formatDate(new Date(achievement.timestamp))}', ${achievement.id})">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polyline points="3,6 5,6 21,6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M8,6V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2V6M10,11v6M14,11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </button>
        `;

        return item;
    }

    renderCalendar() {
        const calendar = document.getElementById('calendar');
        calendar.innerHTML = '';

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // Create calendar grid
        const grid = document.createElement('div');
        grid.className = 'calendar-grid';
        
        // Add day headers
        const days = ['일', '월', '화', '수', '목', '금', '토'];
        days.forEach(day => {
            const header = document.createElement('div');
            header.className = 'calendar-day-header';
            header.textContent = day;
            grid.appendChild(header);
        });

        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = firstDay.getDay();

        // Add empty cells for previous month
        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day other-month';
            grid.appendChild(emptyDay);
        }

        // Add days of current month
        const today = new Date();
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            
            const currentDateStr = this.formatDate(new Date(year, month, day));
            const isToday = currentDateStr === this.formatDate(today);
            const hasAchievements = this.achievements[currentDateStr] && 
                                  this.achievements[currentDateStr].length > 0;

            if (isToday) {
                dayElement.classList.add('today');
            }

            if (hasAchievements) {
                dayElement.classList.add('has-achievements');
            }

            if (this.selectedDate === currentDateStr) {
                dayElement.classList.add('selected');
            }

            dayElement.addEventListener('click', () => {
                // Remove previous selection
                document.querySelectorAll('.calendar-day').forEach(d => {
                    d.classList.remove('selected');
                });
                
                // Add selection to clicked day
                dayElement.classList.add('selected');
                this.selectedDate = currentDateStr;
                this.updateSelectedDayInfo();
            });

            grid.appendChild(dayElement);
        }

        calendar.appendChild(grid);
    }

    updateSelectedDayInfo() {
        const titleElement = document.getElementById('selected-day-title');
        const listElement = document.getElementById('selected-day-list');

        if (!this.selectedDate) {
            titleElement.textContent = '날짜를 선택해주세요';
            listElement.innerHTML = '';
            return;
        }

        const date = new Date(this.selectedDate);
        const achievements = this.achievements[this.selectedDate] || [];

        titleElement.textContent = `${this.formatDisplayDate(date)} (${achievements.length}개)`;
        
        listElement.innerHTML = '';
        achievements
            .sort((a, b) => b.timestamp - a.timestamp)
            .forEach(achievement => {
                const item = document.createElement('li');
                item.className = 'selected-day-item';
                item.innerHTML = `
                    <div class="selected-day-check">✅</div>
                    <div class="selected-day-text">${this.escapeHtml(achievement.text)}</div>
                `;
                listElement.appendChild(item);
            });
    }

    navigateMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.updateCalendarScreen();
    }

    performSearch(query) {
        const searchResults = document.getElementById('search-results');
        const searchEmpty = document.getElementById('search-empty');
        const searchList = document.getElementById('search-list');

        if (!query.trim()) {
            this.showSearchEmpty();
            return;
        }

        const results = this.searchAchievements(query.trim());
        
        if (results.length === 0) {
            searchEmpty.style.display = 'block';
            searchList.style.display = 'none';
            searchEmpty.innerHTML = `
                <div class="search-empty-icon">😔</div>
                <p>"${query}"에 대한 결과가 없어요</p>
                <span>다른 키워드로 검색해보세요</span>
            `;
        } else {
            searchEmpty.style.display = 'none';
            searchList.style.display = 'block';
            this.renderSearchResults(results, query);
        }
    }

    searchAchievements(query) {
        const results = [];
        const queryLower = query.toLowerCase();

        Object.keys(this.achievements).forEach(date => {
            this.achievements[date].forEach(achievement => {
                if (achievement.text.toLowerCase().includes(queryLower)) {
                    results.push({
                        ...achievement,
                        date: date
                    });
                }
            });
        });

        return results.sort((a, b) => b.timestamp - a.timestamp);
    }

    renderSearchResults(results, query) {
        const searchList = document.getElementById('search-list');
        searchList.innerHTML = '';

        results.forEach(result => {
            const item = document.createElement('li');
            item.className = 'search-item';
            
            const highlightedText = this.highlightSearchTerm(result.text, query);
            const date = new Date(result.timestamp);
            
            item.innerHTML = `
                <div class="search-item-text">${highlightedText}</div>
                <div class="search-item-date">${this.formatDisplayDate(date)}</div>
            `;
            
            searchList.appendChild(item);
        });
    }

    highlightSearchTerm(text, query) {
        if (!query) return this.escapeHtml(text);
        
        const escapedText = this.escapeHtml(text);
        const escapedQuery = this.escapeHtml(query);
        const regex = new RegExp(`(${escapedQuery})`, 'gi');
        
        return escapedText.replace(regex, '<mark>$1</mark>');
    }

    showSearchEmpty() {
        const searchEmpty = document.getElementById('search-empty');
        const searchList = document.getElementById('search-list');
        
        searchEmpty.style.display = 'block';
        searchList.style.display = 'none';
        searchEmpty.innerHTML = `
            <div class="search-empty-icon">🔍</div>
            <p>검색어를 입력해보세요</p>
            <span>과거의 멋진 기록들을 찾아보세요</span>
        `;
    }

    updateCharCount(text) {
        const charCount = document.getElementById('char-count');
        charCount.textContent = text.length;
        
        if (text.length > 180) {
            charCount.style.color = '#F79256';
        } else {
            charCount.style.color = '#9CA3AF';
        }
    }

    toggleSaveButton() {
        const saveBtn = document.getElementById('save-btn');
        const input = document.getElementById('achievement-input');
        
        if (input.value.trim()) {
            saveBtn.disabled = false;
        } else {
            saveBtn.disabled = true;
        }
    }

    showSuccessMessage() {
        const messages = [
            '멋진 일을 해냈어요! 🎉',
            '오늘도 성취했어요! ✨',
            '기록이 저장됐어요! 💫',
            '훌륭해요! 👏',
            '잘했어요! 🌟'
        ];

        const message = messages[Math.floor(Math.random() * messages.length)];
        
        // Remove existing message if any
        const existingMessage = document.querySelector('.success-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageElement = document.createElement('div');
        messageElement.className = 'success-message';
        messageElement.textContent = message;
        document.body.appendChild(messageElement);

        // Show message
        setTimeout(() => {
            messageElement.classList.add('show');
        }, 100);

        // Hide message
        setTimeout(() => {
            messageElement.classList.remove('show');
            setTimeout(() => {
                messageElement.remove();
            }, 300);
        }, 2000);
    }

    getPositiveMessage() {
        const messages = [
            '오늘도 멋진 하루! 🌟',
            '새로운 성취를 기다려요! ✨',
            '당신은 할 수 있어요! 💪',
            '작은 성취도 소중해요! 💎',
            '오늘 뭘 해냈을까요? 🤔',
            '하루하루 성장하고 있어요! 🌱',
            '당신의 기록을 응원해요! 📝'
        ];
        
        return messages[Math.floor(Math.random() * messages.length)];
    }

    updateUI() {
        if (this.currentScreen === 'main') {
            this.updateMainScreen();
        } else if (this.currentScreen === 'calendar') {
            this.updateCalendarScreen();
        }
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    formatDisplayDate(date) {
        const options = { 
            month: 'long', 
            day: 'numeric',
            weekday: 'long'
        };
        return date.toLocaleDateString('ko-KR', options);
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    loadAchievements() {
        try {
            const data = localStorage.getItem('achievements');
            return data ? JSON.parse(data) : {};
        } catch (error) {
            console.error('Failed to load achievements:', error);
            return {};
        }
    }

    saveAchievements() {
        try {
            localStorage.setItem('achievements', JSON.stringify(this.achievements));
        } catch (error) {
            console.error('Failed to save achievements:', error);
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AchievementApp();
});

// Service Worker Registration (for PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}