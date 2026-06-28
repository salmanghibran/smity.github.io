/* ==========================================================================
   Salman Ghibran Portfolio - Modern JS State & Parallax Engine
   ========================================================================== */

// --- PROJECT DATABASE (LOADED DYNAMICALLY) ---
let projectsData = [];

// Asynchronously load the projects JSON database
async function loadProjects() {
  try {
    const response = await fetch('projects.json');
    if (!response.ok) {
      throw new Error(`Failed to load projects.json: ${response.statusText}`);
    }
    projectsData = await response.json();
  } catch (error) {
    console.error("Error fetching projects database:", error);
  }
}

// --- APP STATE ---
let currentSectionId = "hero";
let currentProjectIndex = 0;

// --- DOM ELEMENTS ---
const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-link');
const parallaxBg = document.getElementById('parallax-bg');
const parallaxLayers = document.querySelectorAll('.parallax-layer');
const heroContent = document.querySelector('.hero-content');

// Slideshow elements
const projectSubjectImg = document.getElementById('project-subject-img');
const projectClientLogosContainer = document.getElementById('project-client-logos-container');
const projectJobTypeText = document.getElementById('project-job-type-text');
const projectTitleText = document.getElementById('project-title-text');
const projectYearText = document.getElementById('project-year-text');
const projectRoleText = document.getElementById('project-role-text');
const projectVideoIframe = document.getElementById('project-video-iframe');
const slideContainer = document.querySelector('.project-slide-container');

// Buttons & Actions
const navHeroBtn = document.getElementById('nav-hero-btn');
const navProjectsBtn = document.getElementById('nav-projects-btn');
const navAboutBtn = document.getElementById('nav-about-btn');
const heroViewWorksBtn = document.getElementById('hero-view-works-btn');
const heroAboutMeBtn = document.getElementById('hero-about-me-btn');
const prevProjectBtn = document.getElementById('prev-project-btn');
const nextProjectBtn = document.getElementById('next-project-btn');
const projectViewMoreBtn = document.getElementById('project-view-more-btn');

// Modal Elements
const projectModal = document.getElementById('project-modal');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalTitle = document.getElementById('modal-title');
const modalYear = document.getElementById('modal-year');
const modalRole = document.getElementById('modal-role');
const modalDescription = document.getElementById('modal-description');
const modalSoftwaresContainer = document.getElementById('modal-softwares-container');
const modalWatchLink = document.getElementById('modal-watch-link');

// Drawer Elements
const projectDrawer = document.getElementById('project-drawer');
const openDrawerBtn = document.getElementById('open-drawer-btn');
const drawerBackBtn = document.getElementById('drawer-back-btn');
const drawerCardsContainer = document.getElementById('drawer-cards-container');


// ==========================================================================
// 1. MOUSE PARALLAX BACKGROUND
// ==========================================================================
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;

window.addEventListener('mousemove', (e) => {
  // Normalize target coordinates between -1 and 1 relative to screen center
  targetX = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
  targetY = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
});

function animateParallax() {
  // Smoothly interpolate current coordinates towards target coordinates (lerp)
  mouseX += (targetX - mouseX) * 0.02;
  mouseY += (targetY - mouseY) * 0.02;

  // Pixel shift amounts (inverted: Layer 1 furthest background shifts most, Layer 3 closest foreground shifts least)
  const shifts = [36, 20, 8];

  parallaxLayers.forEach((layer, idx) => {
    const maxShift = shifts[idx] || 25;
    const xShift = mouseX * -maxShift;
    const yShift = mouseY * -maxShift;

    // GPU hardware accelerated translate3d with scale to avoid border gaps
    layer.style.transform = `translate3d(${xShift}px, ${yShift}px, 0) scale(1.05)`;
  });

  // Floating Home page content (parallax integration) bound to Layer 3 (maxShift = 8)
  if (heroContent) {
    const heroShiftX = mouseX * -2;
    const heroShiftY = mouseY * -2;
    heroContent.style.transform = `translate3d(${heroShiftX}px, ${heroShiftY}px, 0)`;
  }

  requestAnimationFrame(animateParallax);
}

// Start smooth animation loop
requestAnimationFrame(animateParallax);


// ==========================================================================
// 2. STATE MANAGER (SECTION TRANSITIONS)
// ==========================================================================
function transitionToSection(targetSectionId) {
  if (currentSectionId === targetSectionId) return;

  // Toggle active class on sections
  sections.forEach(sec => {
    if (sec.id === targetSectionId) {
      sec.classList.add('active');
    } else {
      sec.classList.remove('active');
    }
  });

  // Toggle active status on header links
  navLinks.forEach(link => {
    if (link.getAttribute('data-section') === targetSectionId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  currentSectionId = targetSectionId;

  // Stop video iframe playing if moving away from projects page
  if (currentSectionId !== 'projects') {
    const tempSrc = projectVideoIframe.src;
    projectVideoIframe.src = '';
    projectVideoIframe.src = tempSrc;
  }
}

// Hook Section Button Clicks
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    transitionToSection(link.getAttribute('data-section'));
  });
});

heroViewWorksBtn.addEventListener('click', () => {
  transitionToSection('projects');
});

heroAboutMeBtn.addEventListener('click', () => {
  transitionToSection('about');
});


// ==========================================================================
// 3. PROJECT SLIDESHOW SYSTEM
// ==========================================================================
function renderProject(index, direction = 'next') {
  const project = projectsData[index];
  if (!project) return;

  // Set direction-based slide out and slide in positions
  const slideOutTranslate = direction === 'next' ? 'translateX(-30px)' : 'translateX(30px)';
  const slideInTranslate = direction === 'next' ? 'translateX(30px)' : 'translateX(-30px)';

  // Slide out and fade out the current project
  slideContainer.style.transition = 'opacity 0.25s ease-in, transform 0.25s ease-in';
  slideContainer.style.opacity = '0';
  slideContainer.style.transform = slideOutTranslate;

  setTimeout(() => {
    // Populate elements
    projectSubjectImg.src = project.subjectImage;

    // Render dynamic client logos
    if (projectClientLogosContainer) {
      projectClientLogosContainer.innerHTML = '';
      const logos = project.clientLogos || [];
      logos.forEach(logoSrc => {
        const img = document.createElement('img');
        img.src = logoSrc;
        img.alt = "Client Logo";
        img.className = "project-client-logo";
        projectClientLogosContainer.appendChild(img);
      });
    }

    projectJobTypeText.innerText = project.jobType;
    projectTitleText.innerText = project.title;
    projectYearText.innerText = project.year;
    projectRoleText.innerText = project.role;
    projectVideoIframe.src = project.videoUrl;

    // Reset slide container position to start of slide-in (without transition)
    slideContainer.style.transition = 'none';
    slideContainer.style.transform = slideInTranslate;
    slideContainer.style.opacity = '0';

    // Force reflow
    slideContainer.offsetHeight;

    // Slide in and fade in the new project
    slideContainer.style.transition = 'opacity 0.35s cubic-bezier(0.25, 1, 0.5, 1), transform 0.35s cubic-bezier(0.25, 1, 0.5, 1)';
    slideContainer.style.opacity = '1';
    slideContainer.style.transform = 'translateX(0)';

    // Update active state in drawer cards
    const drawerCards = document.querySelectorAll('.project-card');
    drawerCards.forEach((card, idx) => {
      if (idx === index) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  }, 250);
}

prevProjectBtn.addEventListener('click', () => {
  currentProjectIndex = (currentProjectIndex - 1 + projectsData.length) % projectsData.length;
  renderProject(currentProjectIndex, 'prev');
});

nextProjectBtn.addEventListener('click', () => {
  currentProjectIndex = (currentProjectIndex + 1) % projectsData.length;
  renderProject(currentProjectIndex, 'next');
});


// ==========================================================================
// 4. DETAILED MODAL POPUP
// ==========================================================================
function openModal() {
  const project = projectsData[currentProjectIndex];
  if (!project) return;

  modalTitle.innerText = project.title;
  modalYear.innerText = project.year;
  modalRole.innerText = project.role;
  modalDescription.innerText = project.descriptionFull || project.descriptionShort || '';
  modalWatchLink.href = project.watchFullUrl;

  // Render software icons
  modalSoftwaresContainer.innerHTML = '';
  const icons = project.softwareIcons || [];
  icons.forEach(iconPath => {
    const iconWrapper = document.createElement('div');
    iconWrapper.className = 'modal-software-icon';
    
    // Extract name from path for tooltip/alt fallback
    // e.g. "assets/SoftwareIcon_AutodeskMaya.png" -> "AutodeskMaya"
    const parts = iconPath.split('/');
    const filename = parts[parts.length - 1];
    const swName = filename.replace('SoftwareIcon_', '').replace('.png', '');
    
    iconWrapper.setAttribute('title', swName);

    const img = document.createElement('img');
    img.src = iconPath;
    img.alt = swName;

    iconWrapper.appendChild(img);
    modalSoftwaresContainer.appendChild(iconWrapper);
  });

  projectModal.classList.add('active');
  projectModal.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  projectModal.classList.remove('active');
  projectModal.setAttribute('aria-hidden', 'true');
}

projectViewMoreBtn.addEventListener('click', openModal);
modalCloseBtn.addEventListener('click', closeModal);

// Close modal if background is clicked
projectModal.addEventListener('click', (e) => {
  if (e.target === projectModal) {
    closeModal();
  }
});


// ==========================================================================
// 5. BOTTOM SLIDE-UP DRAWER
// ==========================================================================
function openDrawer() {
  projectDrawer.classList.add('active');
  projectDrawer.setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  projectDrawer.classList.remove('active');
  projectDrawer.setAttribute('aria-hidden', 'true');
}

openDrawerBtn.addEventListener('click', openDrawer);
drawerBackBtn.addEventListener('click', closeDrawer);

// Close drawer if clicking outside the panel (the overlay wrapper)
projectDrawer.addEventListener('click', (e) => {
  if (e.target === projectDrawer) {
    closeDrawer();
  }
});

// Build drawer cards programmatically
function initializeDrawer() {
  drawerCardsContainer.innerHTML = '';

  projectsData.forEach((project, idx) => {
    const card = document.createElement('div');
    card.className = `project-card ${idx === currentProjectIndex ? 'active' : ''}`;
    card.setAttribute('data-index', idx);

    card.innerHTML = `
      <div class="card-thumbnail-box">
        <img src="${project.thumbnailImage}" alt="${project.title} Thumbnail" class="card-thumbnail-img">
      </div>
      <div class="card-info">
        <div class="card-header-row">
          <h4 class="card-title">${project.title}</h4>
          <span class="card-year">${project.year}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      currentProjectIndex = idx;
      renderProject(idx);
      closeDrawer();
    });

    drawerCardsContainer.appendChild(card);
  });
}


// ==========================================================================
// INITIALIZE
// ==========================================================================
document.addEventListener('DOMContentLoaded', async () => {
  // Fetch dynamic projects database
  await loadProjects();

  renderProject(currentProjectIndex);
  initializeDrawer();

  // Setup style transitions initial values for Javascript to animate later
  slideContainer.style.transition = 'opacity 0.3s ease, transform 0.3s ease';

  // Setup 3D Card Tilt Effect
  initializeCardTilt();
});


// ==========================================================================
// 6. 3D CARD TILT EFFECT (PROJECT SECTION)
// ==========================================================================
function initializeCardTilt() {
  const wrapper = document.querySelector('.card-parallax-wrapper');
  const card = document.querySelector('.white-box-container');

  if (wrapper && card) {
    let rect = null;
    let enterTimeout = null;

    wrapper.addEventListener('mouseenter', () => {
      // Cache coordinates of the wrapper while it is in flat state
      rect = wrapper.getBoundingClientRect();

      // Set transition for a smooth initial enter tilt
      card.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';

      if (enterTimeout) clearTimeout(enterTimeout);

      // Switch back to quick tracking after the transition completes
      enterTimeout = setTimeout(() => {
        card.style.transition = 'transform 0.08s ease-out';
      }, 400);
    });

    wrapper.addEventListener('mousemove', (e) => {
      // Check if viewport is desktop/tablet (width >= 768px)
      if (window.innerWidth < 768) return;

      // Fallback cache if mouseenter did not trigger
      if (!rect) {
        rect = wrapper.getBoundingClientRect();
      }

      // Calculate absolute mouse coordinates relative to the cached wrapper center
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Normalize mouse coordinates to range [-1, 1]
      const normalizedX = x / (rect.width / 2);
      const normalizedY = y / (rect.height / 2);

      // Max tilt rotation (8 degrees - reduced sensitivity)
      const rotateX = -normalizedY * 8;
      const rotateY = normalizedX * 8;

      // Apply rotation on card
      card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    wrapper.addEventListener('mouseleave', () => {
      if (enterTimeout) clearTimeout(enterTimeout);
      // Smoothly animate back to flat rotation on mouse leave
      card.style.transition = 'transform 0.5s cubic-bezier(0.25, 1, 0.5, 1)';
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
      rect = null; // Reset cached coordinates
    });
  }
}
