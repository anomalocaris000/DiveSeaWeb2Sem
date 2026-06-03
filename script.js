/* =========================
   WEEKLY CAROUSEL (бесконечная плавная анимация)
========================= */

class WeeklyCarousel {
    constructor() {
        this.track = document.querySelector('.weekly-track');
        this.slider = document.querySelector('.weekly-slider');
        
        if (!this.track || !this.slider) {
            console.warn('Weekly Slider: Отсутствуют элементы');
            return;
        }
        
        this.gapSize = 30;
        this.isPaused = false;
        
        this.init();
    }
    
    init() {
        // Убираем CSS анимацию
        this.track.style.animation = 'none';
        this.track.style.display = 'flex';
        this.track.style.gap = this.gapSize + 'px';
        this.track.style.willChange = 'transform';
        
        // Получаем оригинальные карточки
        const originalCards = Array.from(this.track.querySelectorAll('.nft-card'));
        
        // Дублируем карточки в конец (4 скрытые копии)
        originalCards.forEach(card => {
            const clone = card.cloneNode(true);
            this.track.appendChild(clone);
        });
        
        // Запускаем плавную анимацию
        this.startContinuousSlide();
        
        // Паузируем при наведении
        this.slider.addEventListener('mouseenter', () => this.pauseSlide());
        this.slider.addEventListener('mouseleave', () => this.resumeSlide());
    }
    
    getCardWidth() {
        const card = this.track.querySelector('.nft-card');
        return card ? card.offsetWidth : 0;
    }
    
    startContinuousSlide() {
        const cardWidth = this.getCardWidth();
        const shift = cardWidth + this.gapSize;
        const totalWidth = shift * 4; // 4 оригинальные карточки
        const duration = 20000; // 20 секунд на одну карточку
        const speed = totalWidth / duration; // пиксели в миллисекунду
        
        let currentOffset = 0;
        let lastTime = Date.now();
        
        const animate = () => {
            if (!this.isPaused) {
                const now = Date.now();
                const elapsed = now - lastTime;
                lastTime = now;
                
                currentOffset += speed * elapsed;
                
                // Если прошли все 4 карточки, перезагружаем
                if (currentOffset >= totalWidth) {
                    currentOffset = 0;
                    this.track.style.transition = 'none';
                    this.track.style.transform = 'translateX(0)';
                    
                    setTimeout(() => {
                        const firstCard = this.track.firstElementChild;
                        this.track.appendChild(firstCard);
                    }, 50);
                } else {
                    this.track.style.transition = 'none';
                    this.track.style.transform = `translateX(${-currentOffset}px)`;
                }
            }
            
            requestAnimationFrame(animate);
        };
        
        animate();
    }
    
    pauseSlide() {
        this.isPaused = true;
    }
    
    resumeSlide() {
        this.isPaused = false;
    }
}

// Инициализируем ПОСЛЕ загрузки DOM
document.addEventListener('DOMContentLoaded', () => {
    new WeeklyCarousel();
    console.log('✅ Weekly Carousel инициализирован');
});




/* =========================
   КАРУСЕЛЬ СЛАЙДЕР
========================= */

const track = document.querySelector('.explore-grid');
const nextBtn = document.querySelector('.next');
const prevBtn = document.querySelector('.prev');

if (track && nextBtn && prevBtn) {

    // 👉 ВПРАВО (следующая)
    nextBtn.addEventListener('click', () => {
        const firstCard = track.firstElementChild;
        track.appendChild(firstCard); // переносим первую в конец
    });

    // 👉 ВЛЕВО (предыдущая)
    prevBtn.addEventListener('click', () => {
        const lastCard = track.lastElementChild;
        track.insertBefore(lastCard, track.firstElementChild); // последнюю в начало
    });

}


/* =========================
   КАРТОЧКИ - ПОКАЗ ДЕТАЛЕЙ
========================= */

document.querySelectorAll('.nft-card').forEach(card => {
    card.addEventListener('click', (e) => {
        // Пропускаем, если клик на кнопку
        if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
            return;
        }
        
        // Закрываем другие открытые карточки
        document.querySelectorAll('.nft-card.active').forEach(c => {
            if (c !== card) {
                c.classList.remove('active');
            }
        });
        
        // Переключаем текущую карточку
        card.classList.toggle('active');
    });
});

/* =========================
   МОДАЛЬНОЕ ОКНО BID
========================= */

// Создаём модальное окно если его нет
function createBidModal() {
    if (document.querySelector('.bid-modal')) return; // Если уже создано
    
    const modalHTML = `
        <div class="bid-modal-overlay">
            <div class="bid-modal">
                <div class="bid-modal-header">
                    <h2>Сделать ставку</h2>
                    <button class="bid-modal-close">&times;</button>
                </div>
                
                <div class="bid-modal-content">
                    <div class="bid-item">
                        <img id="bid-nft-image" src="" alt="NFT">
                    </div>
                    
                    <div class="bid-form">
                        <h3 id="bid-nft-title">NFT Title</h3>
                        <p class="bid-current-price">
                            Текущая ставка: <span id="bid-nft-price">0 ETH</span>
                        </p>
                        
                        <div class="bid-input-group">
                            <label for="bid-amount">Ваша ставка (ETH):</label>
                            <input 
                                type="number" 
                                id="bid-amount" 
                                placeholder="0.00" 
                                min="0" 
                                step="0.01"
                            >
                        </div>
                        
                        <div class="bid-info">
                            <p>Комиссия платформы: <strong>2.5%</strong></p>
                            <p>Итого: <strong id="bid-total">0 ETH</strong></p>
                        </div>
                        
                        <button id="bid-submit-btn" class="btn btn-primary">
                            Подтвердить ставку
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Открытие модального окна
function openBidModal(nftData) {
    createBidModal();
    
    const modal = document.querySelector('.bid-modal-overlay');
    const closeBtn = document.querySelector('.bid-modal-close');
    const submitBtn = document.querySelector('#bid-submit-btn');
    const bidInput = document.querySelector('#bid-amount');
    
    // Заполняем данные NFT
    document.querySelector('#bid-nft-image').src = nftData.image;
    document.querySelector('#bid-nft-title').textContent = nftData.title;
    document.querySelector('#bid-nft-price').textContent = nftData.price;
    
    // Показываем модальное окно
    modal.classList.add('active');
    
    // Закрытие по кнопке X
    closeBtn.addEventListener('click', () => {
        modal.classList.remove('active');
    });
    
    // Закрытие по клику на фон
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
    
    // Расчёт комиссии при вводе ставки
    bidInput.addEventListener('input', () => {
        const amount = parseFloat(bidInput.value) || 0;
        const commission = amount * 0.025;
        const total = amount + commission;
        document.querySelector('#bid-total').textContent = total.toFixed(2) + ' ETH';
    });
    
    // Отправка ставки
    submitBtn.addEventListener('click', () => {
        const bidAmount = parseFloat(bidInput.value);
        
        if (!bidAmount || bidAmount <= 0) {
            alert('Пожалуйста, введите корректную сумму');
            return;
        }
        
        // Здесь отправляем ставку на сервер
        console.log('Ставка отправлена:', {
            title: nftData.title,
            amount: bidAmount,
            price: nftData.price
        });
        
        alert(`✅ Ставка на ${bidAmount} ETH принята!\n"${nftData.title}"`);
        modal.classList.remove('active');
        bidInput.value = '';
    });
}

/* =========================
   КНОПКА PLACE BID
========================= */

document.querySelectorAll('.btn-small').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        
        const card = btn.closest('.nft-card');
        const nftImage = card.querySelector('.nft-image img')?.src || 'pictures/nft-1.png';
        const nftTitle = card.querySelector('.nft-title')?.textContent || 'NFT';
        const nftPrice = card.querySelector('.nft-price')?.textContent || '0 ETH';
        
        openBidModal({
            image: nftImage,
            title: nftTitle,
            price: nftPrice
        });
    });
});

/* =========================
   ПОИСК
========================= */

const searchInput = document.querySelector('.search-input');

if (searchInput) {

    searchInput.addEventListener('keydown', (e) => {

        // поиск по ENTER
        if (e.key === 'Enter') {

            e.preventDefault();

            const query = searchInput.value.toLowerCase().trim();

            if (!query) {
                alert('Введите название NFT');
                return;
            }

            let foundCard = null;

            const allCards = document.querySelectorAll('.nft-card');

            allCards.forEach(card => {

                const title = card.querySelector('.nft-title')
                    ?.textContent
                    .toLowerCase();

                if (title.includes(query)) {
                    foundCard = card;
                }

            });

            // ЕСЛИ НАЙДЕНА
            if (foundCard) {

                foundCard.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });

                // подсветка
                foundCard.style.border = '3px solid #141416';

                setTimeout(() => {
                    foundCard.style.border = 'none';
                }, 2000);

            } else {

                alert('NFT не найден');

            }

        }

    });

}


/* =========================
   ФИЛЬТРЫ MARKETPLACE
========================= */

const filterBtns = document.querySelectorAll('.filter-btn');
const cards = document.querySelectorAll('.explore-grid .nft-card');

filterBtns.forEach(btn => {

    btn.addEventListener('click', () => {

        // active кнопка
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterType = btn.textContent.trim();

        cards.forEach(card => {

            const title = card.querySelector('.nft-title')
                .textContent
                .toLowerCase();

            const priceText = card.querySelector('.nft-price')
                .textContent;

            const price = parseFloat(priceText);

            // ПОКАЗАТЬ ВСЕ
            if (filterType === 'All Category') {

                card.style.display = 'block';

            }

            // COLLECTION
            else if (filterType === 'Collection') {

                if (
                    title.includes('neon') ||
                    title.includes('galaxy')
                ) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }

            }

            // PRICE
            else if (filterType === 'Price') {

                if (price >= 2) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }

            }

            // BELOW 2 ETH
            else if (filterType === 'Below 2 ETH') {

                if (price < 2) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }

            }

        });

    });

});

/* =========================
   SMOOTH SCROLL
========================= */

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

/* =========================
   КНОПКИ ДЕЙСТВИЯ
========================= */

// Кнопка Connect Wallet
const connectWalletBtn = document.querySelector('.btn-dark');
if (connectWalletBtn) {
    connectWalletBtn.addEventListener('click', () => {
        console.log('Connect Wallet clicked');
        alert('Функция подключения кошелька будет реализована позже');
    });
}

// Кнопки Hero
const exploreBtns = document.querySelectorAll('.btn-primary');
exploreBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        console.log('Explore More clicked');
        // Переход на страницу explore
        // window.location.href = 'explore.html';
    });
});

const createNftBtn = document.querySelector('.btn-light');
if (createNftBtn) {
    createNftBtn.addEventListener('click', () => {
        console.log('Create NFT clicked');
        alert('Функция создания NFT будет реализована позже');
    });
}

/* =========================
   ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ
========================= */

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 DiveSea NFT Marketplace загружен');
    
    // Проверяем наличие необходимых элементов
    const header = document.querySelector('.header');
    const hero = document.querySelector('.hero');
    const footer = document.querySelector('.footer');
    
    console.log('✅ Header:', !!header);
    console.log('✅ Hero:', !!hero);
    console.log('✅ Footer:', !!footer);
});

/* =========================
   ОБРАБОТКА ОШИБОК
========================= */

window.addEventListener('error', (event) => {
    console.error('Ошибка:', event.error);
});

/* =========================
   АДАПТИВНОСТЬ
========================= */

function handleResize() {
    const width = window.innerWidth;
    
    if (width < 768) {
        console.log('📱 Мобильный вид');
    } else if (width < 1100) {
        console.log('📊 Планшет');
    } else {
        console.log('🖥️ Десктоп');
    }
}

window.addEventListener('resize', handleResize);
handleResize(); // Вызываем при загрузке

/* =========================
   PERFORMANCE
========================= */

// Ленивая загрузка изображений (если используется)
if ('IntersectionObserver' in window) {
    const images = document.querySelectorAll('img[data-lazy]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.lazy;
                img.removeAttribute('data-lazy');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}




