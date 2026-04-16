let aboutMeData;
let projectsData;

const fixImagePath = (path, fallback) => {
  if (!path) return fallback;
  return path.replace('../images/', './images/');
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailIllegalRegex = /[^a-zA-Z0-9@._-]/;
const messageIllegalRegex = /[^a-zA-Z0-9@._\-\s]/;

// -------------------- About Me --------------------
const fetchAboutMeData = async () => {
  try {
    const response = await fetch('./data/aboutMeData.json');

    if (!response.ok) {
      throw new Error('Failed to fetch about me data');
    }

    aboutMeData = await response.json();
    renderAboutMe();
  } catch (error) {
    console.error(error);
  }
};

const renderAboutMe = () => {
  const aboutMeSection = document.querySelector('#aboutMe');
  if (!aboutMeSection) return;

  aboutMeSection.innerHTML = '';

  const bioParagraph = document.createElement('p');
  bioParagraph.textContent =
    aboutMeData.aboutMe ?? 'No about me text available.';

  const headshotContainer = document.createElement('div');
  headshotContainer.classList.add('headshotContainer');

  const headshotImage = document.createElement('img');
  headshotImage.src = fixImagePath(
    aboutMeData.headshot,
    './images/headshot.webp'
  );
  headshotImage.alt = 'Headshot image';

  headshotContainer.append(headshotImage);
  aboutMeSection.append(bioParagraph, headshotContainer);
};

// -------------------- Projects --------------------
const fetchProjectsData = async () => {
  try {
    const response = await fetch('./data/projectsData.json');

    if (!response.ok) {
      throw new Error('Failed to fetch projects data');
    }

    projectsData = await response.json();

    renderProjectCards();
    renderDefaultSpotlight();
    setupProjectArrows();
  } catch (error) {
    console.error(error);
  }
};

const renderSpotlight = (project) => {
  const spotlight = document.querySelector('#projectSpotlight');
  const spotlightTitles = document.querySelector('#spotlightTitles');

  if (!spotlight || !spotlightTitles) return;

  spotlightTitles.innerHTML = '';

  const title = document.createElement('h3');
  title.textContent = project.project_name ?? 'No project title';

  const description = document.createElement('p');
  description.textContent =
    project.long_description ?? 'No project description available.';

  const link = document.createElement('a');
  link.href = project.url ?? '#';
  link.textContent = 'Click here to see more...';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';

  spotlightTitles.append(title, description, link);

  spotlight.style.backgroundImage = `url('${fixImagePath(
    project.spotlight_image,
    './images/spotlight_placeholder_bg.webp'
  )}')`;
  spotlight.style.backgroundSize = 'cover';
  spotlight.style.backgroundPosition = 'center';
  spotlight.style.backgroundRepeat = 'no-repeat';
};

const renderDefaultSpotlight = () => {
  if (!projectsData || projectsData.length === 0) return;
  renderSpotlight(projectsData[0]);
};

const renderProjectCards = () => {
  const projectList = document.querySelector('#projectList');
  if (!projectList) return;

  projectList.innerHTML = '';

  const fragment = document.createDocumentFragment();

  projectsData.forEach((project) => {
    const card = document.createElement('div');
    card.classList.add('projectCard');
    card.id = project.project_id ?? '';

    const title = document.createElement('h4');
    title.textContent = project.project_name ?? 'No project title';

    const description = document.createElement('p');
    description.textContent =
      project.short_description ?? 'No short description available.';

    card.style.backgroundImage = `url('${fixImagePath(
      project.card_image,
      './images/card_placeholder_bg.webp'
    )}')`;
    card.style.backgroundSize = 'cover';
    card.style.backgroundPosition = 'center';
    card.style.backgroundRepeat = 'no-repeat';

    card.append(title, description);

    card.addEventListener('pointerdown', () => {
      renderSpotlight(project);
    });

    fragment.append(card);
  });

  projectList.append(fragment);
};

const setupProjectArrows = () => {
  const projectList = document.querySelector('#projectList');
  const leftArrow = document.querySelector('.arrow-left');
  const rightArrow = document.querySelector('.arrow-right');

  if (!projectList || !leftArrow || !rightArrow) return;

  const getScrollAmount = () => {
    const firstCard = projectList.querySelector('.projectCard');
    if (!firstCard) return 220;

    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
    return isDesktop ? firstCard.offsetHeight + 20 : firstCard.offsetWidth + 20;
  };

  const scrollProjects = (direction) => {
    const amount = getScrollAmount();
    const isDesktop = window.matchMedia('(min-width: 1024px)').matches;

    if (isDesktop) {
      projectList.scrollBy({
        top: direction * amount,
        behavior: 'smooth',
      });
    } else {
      projectList.scrollBy({
        left: direction * amount,
        behavior: 'smooth',
      });
    }
  };

  leftArrow.addEventListener('pointerdown', () => {
    scrollProjects(-1);
  });

  rightArrow.addEventListener('pointerdown', () => {
    scrollProjects(1);
  });
};

// -------------------- Form Validation --------------------
const setupFormValidation = () => {
  const form = document.querySelector('#formSection');
  const emailInput = document.querySelector('#contactEmail');
  const messageInput = document.querySelector('#contactMessage');
  const emailError = document.querySelector('#emailError');
  const messageError = document.querySelector('#messageError');
  const charactersLeft = document.querySelector('#charactersLeft');

  if (!form || !emailInput || !messageInput) return;

  const updateCharacterCount = () => {
    const currentLength = messageInput.value.length;
    charactersLeft.textContent = `Characters: ${currentLength}/300`;

    if (currentLength > 300) {
      charactersLeft.classList.add('error');
    } else {
      charactersLeft.classList.remove('error');
    }
  };

  const validateEmail = () => {
    const value = emailInput.value.trim();
    emailError.textContent = '';

    if (!value) {
      emailError.textContent = 'Email is required.';
      return false;
    }

    if (emailIllegalRegex.test(value)) {
      emailError.textContent = 'Email contains illegal characters.';
      return false;
    }

    if (!emailRegex.test(value)) {
      emailError.textContent = 'Please enter a valid email address.';
      return false;
    }

    return true;
  };

  const validateMessage = () => {
    const value = messageInput.value.trim();
    messageError.textContent = '';

    if (!value) {
      messageError.textContent = 'Message is required.';
      return false;
    }

    if (messageIllegalRegex.test(value)) {
      messageError.textContent = 'Message contains illegal characters.';
      return false;
    }

    if (messageInput.value.length > 300) {
      messageError.textContent = 'Message must be 300 characters or less.';
      return false;
    }

    return true;
  };

  emailInput.addEventListener('input', validateEmail);

  messageInput.addEventListener('input', () => {
    updateCharacterCount();
    validateMessage();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const emailValid = validateEmail();
    const messageValid = validateMessage();
    updateCharacterCount();

    if (emailValid && messageValid) {
      alert('Form submitted successfully. Validation passed!');
    }
  });

  updateCharacterCount();
};

// -------------------- Start --------------------
fetchAboutMeData();
fetchProjectsData();
setupFormValidation();