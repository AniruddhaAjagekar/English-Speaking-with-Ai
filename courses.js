document.addEventListener('DOMContentLoaded', function() {
    // Filter courses by level
    const filterBtns = document.querySelectorAll('.filter-btn');
    const courseCards = document.querySelectorAll('.course-card');
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Update active button
            filterBtns.forEach(b => b.classList.remove('btn-primary'));
            filterBtns.forEach(b => b.classList.add('btn-outline-primary'));
            this.classList.remove('btn-outline-primary');
            this.classList.add('btn-primary');
            
            const filter = this.dataset.filter;
            
            // Filter courses
            courseCards.forEach(card => {
                if (filter === 'all' || card.dataset.level === filter) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
    
    // Handle enroll button clicks
    const enrollBtns = document.querySelectorAll('.enroll-btn');
    
    enrollBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const courseTitle = this.closest('.card').querySelector('.card-title').textContent;
            alert(`Thank you for your interest in "${courseTitle}"! You will be redirected to the enrollment page.`);
            // In a real application, redirect to enrollment/payment page
        });
    });
});