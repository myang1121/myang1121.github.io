// Dropdown menu filter logic (to be complete)
document.querySelectorAll('.dropdown-button').forEach(button => {
    button.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdown = button.parentElement;
        const isOpen = dropdown.classList.contains('open');
        
        document.querySelectorAll('.filter-dropdown').forEach(d => {
            d.classList.remove('open');
        });
        
        if (!isOpen) {
            dropdown.classList.add('open');
        }
    });
});

document.addEventListener('click', () => {
    document.querySelectorAll('.filter-dropdown').forEach(d => {
        d.classList.remove('open');
    });
});

// Automatic pagination logic (9 projects per page)
document.addEventListener('DOMContentLoaded', () => {
    const itemsPerPage = 9;
    const gridItems = Array.from(document.querySelectorAll('.grid-container .grid-item'));
    const paginationContainer = document.querySelector('.pagination');

    if (!paginationContainer || gridItems.length === 0) {
        return;
    }
    
    let currentPage = 1;
    
    // Sort gridItems newest-first then re-append them to .grid-container
    const gridContainer = document.querySelector('.grid-container');
    const activeFilters = {
        type: null,
        year: null,
        hardware: null
    };
     
    gridItems.sort((a, b) => {
        // Checks data-priority first
        const prioA = parseInt(a.dataset.priority, 10) || Infinity;
        const prioB = parseInt(b.dataset.priority, 10) || Infinity;
        if (prioA !== prioB) {
            return prioA - prioB;
        }
        // If no priority, sort by newest project first
        const getTime = el => Date.parse(el.querySelector('.project-date')?.textContent) || new Date(el.dataset.year || 0, 0, 1).getTime();
        return getTime(b) - getTime(a);
    });
    gridItems.forEach(item => gridContainer.appendChild(item));

    function showPage(page) {
        // Filter gridItems
        const filteredItems = gridItems.filter(item => {
            const matchType = !activeFilters.type || (item.dataset.type || '').toLowerCase().includes(activeFilters.type.toLowerCase());
            const matchYear = !activeFilters.year || item.dataset.year === activeFilters.year || item.querySelector('.project-date')?.textContent.startsWith(activeFilters.year);
            const matchHardware = !activeFilters.hardware || (item.dataset.hardware || '').toLowerCase().includes(activeFilters.hardware.toLowerCase());
            return matchType && matchYear && matchHardware;
        });

        // Slice gridItems into pages of 9
        currentPage = page;
        const startIndex = (page - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;

        // Hide all items first, then show only the 9 matching items for this page
        gridItems.forEach(item => item.style.display = 'none');
        filteredItems.slice(startIndex, endIndex).forEach(item => {
            item.style.display = 'flex';
        });

        const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
        renderPagination(totalPages);
    }

    function createPageLink(label, targetPage, isActive = false, extraClass = '') {
        const link = document.createElement('a');
        link.href = '#';
        link.textContent = label;
        link.className = `page-link ${extraClass}`.trim();

        if (isActive) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
        
        link.addEventListener('click', (e) => {
            e.preventDefault();
            showPage(targetPage);
            // Smoothly scroll back up to the filter/grid area when switching pages
            document.querySelector('.filter-section').scrollIntoView({
                behavior: 'smooth'
            });
        });

        return link;
    }

    function renderPagination(totalPages) {
        paginationContainer.innerHTML = '';

        // Hide pagination bar completely if there are 9 or fewer projects
        if (totalPages <= 1) {
            return;
        }

        // Build page numbers (automatically adds "..." when I page 5 pages)
        const pagesToShow = [];
        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 ||
                i === totalPages ||
                (i >= currentPage - 1 && i <= currentPage + 1)
            ) {
                pagesToShow.push(i);
            } else if (pagesToShow[pagesToShow.length - 1] !== '...') {
                pagesToShow.push('...');
            }
        }
        pagesToShow.forEach(item => {
            if (item === '...') {
                const span = document.createElement('span');
                span.className = 'page-ellipsis';
                span.textContent = '...';
                paginationContainer.appendChild(span);
            } else {
                paginationContainer.appendChild(
                    createPageLink(item, item, item === currentPage)
                );
            }
        });

        // Add NEXT button if not on the final page
        if (currentPage < totalPages) {
            paginationContainer.appendChild(
                createPageLink('NEXT', currentPage + 1, false, 'next')
            );
        }
    }

    document.querySelectorAll('.filter-dropdown').forEach(dropdown => {
        const span = dropdown.querySelector('.dropdown-button span');
        const defaultText = span.textContent.trim();
        const key = defaultText.toLowerCase();

        dropdown.querySelectorAll('.dropdown-menu a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const val = link.textContent.trim();
                activeFilters[key] = (activeFilters[key] === val || val.toLowerCase() === 'all') ? null : val;
                span.textContent = activeFilters[key] ? `${defaultText}: ${val}` : defaultText;
                dropdown.classList.remove('open');
                showPage(1);
            });
        });
    });

    // Initialize page 1 on load
    showPage(1);
});