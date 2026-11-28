import type {
  PortfolioBundle,
  Publication,
  PublicationCategory,
} from './types';
import {
  peerReviewedPapers,
  conferenceProceedings,
  books,
  editedBooks,
  bookChapters,
  technicalReports,
  highlights as rawPublicationHighlights,
} from './publicationsRaw';

function mapRawPublications(
  items: Array<{
    authors?: string;
    title?: string;
    journal?: string;
    conference?: string;
    bookTitle?: string;
    report?: string;
    publisher?: string;
    institution?: string;
    year?: number;
    date?: string;
    location?: string;
    pages?: string;
    isbn?: string;
    doi?: string;
    impactFactor?: string;
    note?: string;
    fullText?: string;
  }>,
  category: PublicationCategory,
  startId: number
): Publication[] {
  return items.map((item, idx) => ({
    id: startId + idx,
    category,
    authors: item.authors ?? null,
    title: item.title ?? null,
    venue:
      item.journal ??
      item.conference ??
      item.bookTitle ??
      item.report ??
      null,
    publisher: item.publisher ?? null,
    institution: item.institution ?? null,
    year: item.year ?? null,
    date: item.date ?? null,
    location: item.location ?? null,
    pages: item.pages ?? null,
    isbn: item.isbn ?? null,
    doi: item.doi ?? null,
    impactFactor: item.impactFactor ?? null,
    note: item.note ?? null,
    fullText: item.fullText ?? null,
    imageUrl: null,
    sortOrder: idx + 1,
  }));
}

const defaultPublicationsList: Publication[] = [
  ...mapRawPublications(peerReviewedPapers, 'PEER_REVIEWED', 1),
  ...mapRawPublications(conferenceProceedings, 'CONFERENCE', 1000),
  ...mapRawPublications(books, 'BOOK', 2000),
  ...mapRawPublications(editedBooks, 'EDITED_BOOK', 3000),
  ...mapRawPublications(bookChapters, 'BOOK_CHAPTER', 4000),
  ...mapRawPublications(technicalReports, 'TECHNICAL_REPORT', 5000),
];

export const defaultPortfolioBundle: PortfolioBundle = {
  profile: {
    id: 1,
    name: 'Prof. Bharath Haridas Aithal',
    shortName: 'Bharath H Aithal',
    designation: 'Associate Professor',
    department:
      'Ranbir & Chitra Gupta School of Infrastructure Design and Management',
    institution: 'IIT Kharagpur',
    groupName: 'Energy and Urban Research Group (EURG) — IIT Kharagpur',
    badges: ['IIT Kharagpur', 'IISc Alumnus', 'EURG Lab'],
    focusTags: [
      { label: 'Urban Remote Sensing & GIS', color: 'sky' },
      { label: 'Land Use Land Cover (LULC)', color: 'blue' },
      { label: 'Satellite Data Analysis', color: 'cyan' },
      { label: 'Geospatial AI & Urban Analytics', color: 'violet' },
      { label: 'Machine Learning & Deep Learning', color: 'amber' },
      { label: 'Urban Floods & Disaster Management', color: 'rose' },
      { label: 'Smart Cities & Resilience', color: 'emerald' },
    ],
    bio: 'Associate Professor at Ranbir & Chitra Gupta School of Infrastructure Design and Management, IIT Kharagpur. Leading advanced academic research in urbanisation, satellite data mining, cellular automata modeling, and disaster resilience.',
    profileImage: '/bharat.jpeg',
    nptelCourseUrl:
      'https://onlinecourses.nptel.ac.in/e-learning/preview/noc26_de28',
    nptelCourseLabel: 'NPTEL SWAYAM Course',
    iitkgpLogoUrl:
      'https://ik.imagekit.io/krishdheniya/images/alumni/iitkgp-logo.jpg',
    eurgLogoUrl:
      'https://ik.imagekit.io/krishdheniya/images/alumni/eurg-logo.png',
  },

  contact: {
    id: 1,
    heroName: 'Prof. Bharath H Aithal',
    heroSubtitle:
      'Associate Professor, Ranbir & Chitra Gupta School of Infrastructure Design and Management, IIT Kharagpur',
    position: 'Associate Professor',
    school:
      'Ranbir & Chitra Gupta School of Infrastructure Design and Management (RCG SIDM)',
    address:
      'Third Floor, Indian Institute of Technology Kharagpur, West Bengal, India 731302',
    phone: '+91-3222-284944',
    email: 'bharath@infra.iitkgp.ac.in',
    institution: 'Indian Institute of Technology Kharagpur',
    officeFloor: 'Third Floor, RCG SIDM',
    region: 'Kharagpur, West Bengal, India 731302',
    mapEmbedUrl:
      'https://www.google.com/maps?q=Ranbir%20and%20Chitra%20Gupta%20School%20of%20Infrastructure%20Design%20and%20Management%20IIT%20Kharagpur&z=16&output=embed',
    profileLinks: [
      {
        label: 'Google Scholar',
        href: 'https://scholar.google.co.in/citations?user=j-trcFUAAAAJ&hl=en&oi=ao',
      },
      {
        label: 'ResearchGate',
        href: 'https://www.researchgate.net/profile/Dr_Bharath_Aithal',
      },
      {
        label: 'ORCID',
        href: 'https://orcid.org/0000-0002-4323-6254',
      },
    ],
    academicIds: [
      { label: 'Researcher ID', value: 'Q-7182-2016' },
      { label: 'Scopus ID', value: '55311646000' },
    ],
  },

  researchAreas: [
    {
      id: 1,
      title: 'Urban Data Mining',
      description:
        'Advanced data mining and spatial analytics to extract multidimensional urban patterns from big geospatial datasets.',
      tags: ['Data Mining', 'Big Data', 'Urban Analytics'],
      imageUrl: '/research/urban-analytics-photo.webp',
      marqueeRow: 1,
      sortOrder: 1,
    },
    {
      id: 2,
      title: 'Urban Pattern Recognition',
      description:
        'Pattern recognition algorithms and soft computing to analyze urban morphology, growth corridors, and spatial configuration.',
      tags: ['Pattern Recognition', 'Morphology', 'Spatial Dynamics'],
      imageUrl: '/research/urban-pattern-recognition-photo.webp',
      marqueeRow: 1,
      sortOrder: 2,
    },
    {
      id: 3,
      title: 'Urban Heat Island Analysis',
      description:
        'Assessing Surface Urban Heat Island (SUHI) intensity and microclimate variability using thermal remote sensing.',
      tags: ['UHI', 'SUHI', 'Thermal Remote Sensing'],
      imageUrl: '/research/urban-heat-photo.webp',
      marqueeRow: 1,
      sortOrder: 3,
    },
    {
      id: 4,
      title: 'Machine Learning in Urban Land Use Modelling',
      description:
        'Applying supervised and unsupervised machine learning algorithms for high-accuracy LULC classification and transition modeling.',
      tags: ['Machine Learning', 'LULC', 'Land Cover'],
      imageUrl: '/research/ml-land-use-photo.webp',
      marqueeRow: 1,
      sortOrder: 4,
    },
    {
      id: 5,
      title: 'Intelligent Automatic Urban Mapping and Climate Change',
      description:
        'Automated satellite imagery classification pipelines assessing long-term climate vulnerability and land transformation.',
      tags: ['Satellite Analysis', 'Climate Change', 'Auto Mapping'],
      imageUrl: '/research/automatic-mapping-climate-photo.webp',
      marqueeRow: 1,
      sortOrder: 5,
    },
    {
      id: 6,
      title: 'Feature Extraction',
      description:
        'Extracting building footprints, road networks, and urban infrastructure from high-resolution satellite and aerial data.',
      tags: ['Feature Extraction', 'Infrastructure', 'Computer Vision'],
      imageUrl: '/research/feature-extraction-photo.webp',
      marqueeRow: 1,
      sortOrder: 6,
    },
    {
      id: 7,
      title: 'Analysis of UAV Imagery',
      description:
        'High-resolution Unmanned Aerial Vehicle (UAV) / Drone data processing for localized infrastructure audit and terrain mapping.',
      tags: ['UAV / Drone', 'High-Resolution', 'Photogrammetry'],
      imageUrl: '/research/remote-sensing-photo.webp',
      marqueeRow: 2,
      sortOrder: 7,
    },
    {
      id: 8,
      title: 'Night Time Urban Data Analysis',
      description:
        'Developing automatic classifiers using Night-Time Lights (NTL) satellite data to track electrification, economic activity, and urbanisation.',
      tags: ['Night-Time Lights', 'Classifiers', 'Urbanisation'],
      imageUrl: '/research/night-urban-data-photo.webp',
      marqueeRow: 2,
      sortOrder: 8,
    },
    {
      id: 9,
      title: 'Hyperspectral Urban Data Mining',
      description:
        'Spectroscopy and hyperspectral band analytics for urban material characterization and environmental monitoring.',
      tags: ['Hyperspectral', 'Spectroscopy', 'Remote Sensing'],
      imageUrl: '/research/hyperspectral-data-photo.webp',
      marqueeRow: 2,
      sortOrder: 9,
    },
    {
      id: 10,
      title: 'Environmental Analysis and Management',
      description:
        'Ecosystem valuation, natural capital accounting, and sustainability frameworks for regional and urban planning.',
      tags: ['Environment', 'Ecosystem Services', 'Sustainability'],
      imageUrl: '/research/environment-management-photo.webp',
      marqueeRow: 2,
      sortOrder: 10,
    },
    {
      id: 11,
      title: 'ML/DL Application in Urban Resilience',
      description:
        'Deep neural networks and convolutional models for predicting urban stress, resilience indices, and dynamic pattern shifts.',
      tags: ['Deep Learning', 'Resilience', 'Neural Networks'],
      imageUrl: null,
      marqueeRow: 2,
      sortOrder: 11,
    },
    {
      id: 12,
      title: 'Disaster Management & Urban Floods',
      description:
        'Flood vulnerability modeling, coastal inundation risk assessment, and prioritizing critical emergency infrastructure.',
      tags: ['Disaster Mitigation', 'Urban Floods', 'FReSMO'],
      imageUrl: null,
      marqueeRow: 2,
      sortOrder: 12,
    },
  ],

  projects: [
    {
      id: 1,
      title:
        'Spatial Decision Support System for Select Smart Cities in India Using Nature-Inspired Techniques',
      agency:
        'Science and Engineering Research Board (SERB), Govt. of India',
      years: '2017–20',
      imageUrl: '/projects/smart-city-decision-support.webp',
      sortOrder: 1,
    },
    {
      id: 2,
      title:
        'Scenario Based Projections of Future Land Use: A Spatially Explicit Knowledge Base for Climate Resilience',
      agency: 'ISIRD, SRIC, IIT Kharagpur',
      years: '2017–21',
      imageUrl: '/projects/land-use-resilience.webp',
      sortOrder: 2,
    },
    {
      id: 3,
      title:
        'Planning Smart Cities: Urban Dynamics and Surface Temperature Extraction Using Hyperspectral Remote Sensing Data',
      agency:
        'Department of Science and Technology (DST), Govt. of West Bengal',
      years: '2018–21',
      imageUrl: '/projects/hyperspectral-temperature.webp',
      sortOrder: 3,
    },
    {
      id: 4,
      title:
        'Developing a Spatial Data Infrastructure with Application in Urban Transport',
      agency: 'NRDMS, Govt. of India',
      years: '2019–22',
      imageUrl: '/projects/urban-transport-sdi.webp',
      sortOrder: 4,
    },
    {
      id: 5,
      title:
        'Developing an Integrated Land Use-transport-emissions Model Utilizing Emerging Big Data Sources for Quantifying Energy and Environmental Impacts of Ridesharing Services',
      agency: 'SPARC, Govt. of India',
      years: '2019–22',
      imageUrl: '/projects/ridesharing-emissions.webp',
      sortOrder: 5,
    },
    {
      id: 6,
      title:
        'Natural Capital Accounting and Valuation of Ecosystem Services- Karnataka State, India (Joint PI)',
      agency: 'United Nations Statistics Division (PI: Dr. Ramachandra TV, IISc)',
      years: '2019–2022',
      imageUrl: null,
      sortOrder: 6,
    },
    {
      id: 7,
      title: 'Exploring Biofuel Prospects in West Coast of India',
      agency: 'ISRO-IISc STC',
      years: '2019–2021',
      imageUrl: null,
      sortOrder: 7,
    },
    {
      id: 8,
      title: 'Study on young children and climate',
      agency: 'ICLEI – Local Governments for Sustainability',
      years: '2022',
      imageUrl: '/projects/children-climate.webp',
      sortOrder: 8,
    },
    {
      id: 9,
      title:
        'Centre of Excellence on Energy-Aware Urban Infrastructure, Under Intensification of Research in High Priority Areas (IRHPA)',
      agency: 'DST, Govt. of India',
      years: '',
      imageUrl: '/projects/energy-infrastructure.webp',
      sortOrder: 9,
    },
    {
      id: 10,
      title:
        'Assam Skill University (ASU) Management and Operating System Development',
      agency: 'KPMG Advisory Services Private Limited',
      years: '2024–2027',
      imageUrl: null,
      sortOrder: 10,
    },
    {
      id: 11,
      title:
        'Assessing Urban Infrastructure Quality And Flood Vulnerability In Indian Cities Using High-Resolution Satellite Imagery: Impacts On Monsoon Resilience And Service Access For Slum Areas',
      agency: 'Funded by ISRO SAC',
      years: '2026–2029',
      imageUrl: null,
      sortOrder: 11,
    },
    {
      id: 12,
      title:
        'Integrated Smart Digital Twin Platform for IIT Kharagpur Campus (IoE Grant)',
      agency: 'IIT Kharagpur',
      years: '',
      imageUrl: null,
      sortOrder: 12,
    },
    {
      id: 13,
      title:
        'Strategic Reorganisation of Ownership and Jurisdiction of Roads in the Kolkata City to Facilitate Efficient Road Maintenance',
      agency: 'West Bengal Govt. Exe. Engg. (PWD), Howrah Divn',
      years: '',
      imageUrl: null,
      sortOrder: 13,
    },
  ],

  researchGroup: {
    highlights: [
      { value: '15', label: 'Doctoral Students' },
      { value: '08', label: 'Awarded PhDs' },
      { value: '01', label: 'Postdoctoral Fellow' },
      { value: '33', label: 'Alumni (Post Graduates)' },
    ],
    members: [
      // Doctoral Students (15)
      {
        id: 1,
        category: 'DOCTORAL',
        name: 'Tanaya Sarmah',
        status: 'Awarded',
        tenure: 'Autumn 2016 – Spring 2021',
        startYear: '2016',
        endYear: '2021',
        researchArea: 'Disaster Research – Urban Floods',
        qualification: 'M.U.R.P. (Town & Regional Planning)',
        thesisTitle:
          'A Methodology for Prioritizing Critical Infrastructures for Urban Flood-Prone Areas: A Case of Guwahati, Assam',
        graduatingYear: '2021',
        currentJob:
          'Assistant Professor, Indian Institute of Technology Roorkee',
        email: null,
        imageUrl: '/images/rs/1.jpg',
        sortOrder: 1,
      },
      {
        id: 2,
        category: 'DOCTORAL',
        name: 'Chandan M C',
        status: 'Awarded',
        tenure: 'Spring 2016 – Spring 2021',
        startYear: '2016',
        endYear: '2021',
        researchArea: 'Urban Pattern Data Mining and Modelling',
        qualification: 'M.Tech. (Remote Sensing and GIS)',
        thesisTitle:
          'Urban Land Use Modelling and Developing a Framework of Spatial Decision Support System for Indian Cities',
        graduatingYear: '2021',
        currentJob:
          'Assistant Professor, National Institute of Technology Suratkal',
        email: null,
        imageUrl: '/images/rs/2.jpg',
        sortOrder: 2,
      },
      {
        id: 3,
        category: 'DOCTORAL',
        name: 'Prakash P S',
        status: 'Awarded',
        tenure: 'Spring 2017 – Autumn 2021',
        startYear: '2017',
        endYear: '2021',
        researchArea: 'Building Extraction Using Deep Learning Methods',
        qualification: 'M.Tech. (Remote Sensing and GIS)',
        thesisTitle:
          'Urban Structure Extraction Using Soft Computing Techniques',
        graduatingYear: '2021',
        currentJob:
          'Research Associate, Irish Centre for High End Computing (ICHEC), NUI Galway',
        email: null,
        imageUrl: '/images/rs/3.jpg',
        sortOrder: 3,
      },
      {
        id: 4,
        category: 'DOCTORAL',
        name: 'Nimish Gupta',
        status: 'Awarded',
        tenure: 'Autumn 2017 – Autumn 2022',
        startYear: '2017',
        endYear: '2022',
        researchArea: 'Land Surface Temperature Modelling',
        qualification: 'M.Tech. (Environmental Science and Technology)',
        thesisTitle:
          'Estimating and Forecasting Land Surface Temperature Responses to Altering Urban Landscape',
        graduatingYear: '2022',
        currentJob:
          'Senior Associate, Adaptation and Risk Analysis Team, CSTEP',
        email: null,
        imageUrl: '/images/rs/4.jpg',
        sortOrder: 4,
      },
      {
        id: 5,
        category: 'DOCTORAL',
        name: 'Aishwarya Narendr',
        status: 'Awarded',
        tenure: 'Spring 2018 – Autumn 2023',
        startYear: '2018',
        endYear: '2023',
        researchArea: 'Disaster Management in Coastal Regions',
        qualification: 'MCP',
        thesisTitle:
          'Flood Resilient Scenario Modelling (FReSMO) For Assessing Coastal Flood Risk Of Built Infrastructure',
        graduatingYear: '2023',
        currentJob:
          'Analyst – Research and Knowledge Management, Coalition for Disaster Resilient Infrastructure',
        email: null,
        imageUrl: '/images/rs/5.jpg',
        sortOrder: 5,
      },
      {
        id: 6,
        category: 'DOCTORAL',
        name: 'Ram Thilak',
        status: 'Current',
        tenure: 'Autumn 2018 –',
        startYear: '2018',
        endYear: '2024',
        researchArea: 'Hyperspectral Image Segmentation and Classification',
        qualification:
          'M.Tech, Remote Sensing and Geographic Information System',
        thesisTitle: null,
        graduatingYear: '2024',
        currentJob: 'Assistant Professor, Reva Institute of Technology',
        email: 'ramthilak@iitkgp.ac.in',
        imageUrl: '/images/rs/6.jpg',
        sortOrder: 6,
      },
      {
        id: 7,
        category: 'DOCTORAL',
        name: 'Madhumita Dey',
        status: 'Awarded',
        tenure: 'Autumn 2020 – Autumn 2024',
        startYear: '2020',
        endYear: '2024',
        researchArea: 'Feature Extraction of Transport Infrastructure',
        qualification: 'Integrated Geoinformatics (B.Tech – M.Tech)',
        thesisTitle:
          'Developing a Framework for Road Feature Information Extraction from Remotely Sensed Data',
        graduatingYear: '2024',
        currentJob: 'Research Scientist, Tata Consultancy Services (TCS)',
        email: null,
        imageUrl: '/images/rs/7.png',
        sortOrder: 7,
      },
      {
        id: 8,
        category: 'DOCTORAL',
        name: 'Aniruddha Khatua',
        status: 'Awarded',
        tenure: 'Autumn 2021 – Autumn 2025',
        startYear: '2021',
        endYear: '2025',
        researchArea: 'Transport Emission Analysis Using RS Techniques',
        qualification:
          'M.Tech, Remote Sensing and Geographic Information System',
        thesisTitle:
          'Developing Deep Learning-Based Methods for Enhanced Integration of Land Use and Transportation Model',
        graduatingYear: '2025',
        currentJob:
          'Assistant Professor, Shree Guru Gobind Singh Tricentenary University (SGT University)',
        email: null,
        imageUrl: '/images/rs/8.jpg',
        sortOrder: 8,
      },
      {
        id: 9,
        category: 'DOCTORAL',
        name: 'Anita Gautam',
        status: 'Thesis Submitted',
        tenure: 'Autumn 2021 –',
        startYear: '2021',
        endYear: 'current',
        researchArea: 'Urban Remote Sensing',
        qualification: 'M.Tech, Remote Sensing',
        thesisTitle:
          'Urban Land Use Modelling with High-Resolution Remote Sensing Data: A Comprehensive Methodological Approach',
        graduatingYear: null,
        currentJob: null,
        email: 'gautama076@kgpian.iitkgp.ac.in',
        imageUrl: '/images/rs/9.jpg',
        sortOrder: 9,
      },
      {
        id: 10,
        category: 'DOCTORAL',
        name: 'Anurag Aman Kaushal',
        status: 'Awarded',
        tenure: 'Autumn 2021 – Autumn 2026',
        startYear: '2021',
        endYear: '2026',
        researchArea:
          'Scientific Validation of Vastu Shastra Through Building IEQ and Energy Efficiency Studies',
        qualification:
          'M.Arch, School of Planning and Architecture Bhopal (SPA Bhopal)',
        thesisTitle:
          'Thermal Comfort in Vastu Compliant vs Vastu Non-Compliant Residential Buildings: Development of a Vastu Based Assessment Framework',
        graduatingYear: '2026',
        currentJob:
          'Assistant Professor, School of Planning and Architecture Bhopal (SPA Bhopal)',
        email: null,
        imageUrl: '/images/rs/10.jpg',
        sortOrder: 10,
      },
      {
        id: 11,
        category: 'DOCTORAL',
        name: 'Rajesh Singh Rana',
        status: 'Current',
        tenure: 'Autumn 2024 –',
        startYear: '2024',
        endYear: 'current',
        researchArea: 'Land Surface Temperature and Heat',
        qualification: 'M.Sc, Remote Sensing & GIS',
        thesisTitle: null,
        graduatingYear: null,
        currentJob: null,
        email: 'rajeshsr.24@kgpian.iitkgp.ac.in',
        imageUrl: '/images/rs/11.jpg',
        sortOrder: 11,
      },
      {
        id: 12,
        category: 'DOCTORAL',
        name: 'Apratim Bhattacharya',
        status: 'Current',
        tenure: 'Autumn 2024 –',
        startYear: '2024',
        endYear: 'current',
        researchArea: 'Urban Sensing and Development of Onboard Analytics',
        qualification:
          'M.Tech, Infrastructure Design and Management, IIT Kharagpur; M.Tech, Geoinformatics, IIEST Shibpur',
        thesisTitle: null,
        graduatingYear: null,
        currentJob: null,
        email: 'apratimbhat.24@kgpian.iitkgp.ac.in',
        imageUrl: '/images/rs/12.jpg',
        sortOrder: 12,
      },
      {
        id: 13,
        category: 'DOCTORAL',
        name: 'Sukanya Mukherjee',
        status: 'Current',
        tenure: 'Autumn 2025 –',
        startYear: '2025',
        endYear: 'current',
        researchArea: 'Flood Analytics and Hazard',
        qualification:
          'M.Sc, Geography, University of Calcutta; M.Tech, Remote Sensing and GIS, Indian Institute of Remote Sensing',
        thesisTitle: null,
        graduatingYear: null,
        currentJob: null,
        email: 'SUKANYAM10425@KGPIAN.IITKGP.AC.IN',
        imageUrl: '/images/rs/13.jpg',
        sortOrder: 13,
      },
      {
        id: 14,
        category: 'DOCTORAL',
        name: 'Neetu Yadav',
        status: 'Current',
        tenure: 'Autumn 2026 –',
        startYear: '2026',
        endYear: 'current',
        researchArea: 'Optical Remote Sensing',
        qualification: 'M.Sc. Geoinformatics, Central University of Haryana',
        thesisTitle: null,
        graduatingYear: null,
        currentJob: null,
        email: 'NEETU26@KGPIAN.IITKGP.AC.IN',
        imageUrl: '/research-group/neetu-yadav.jpeg',
        sortOrder: 14,
      },
      {
        id: 15,
        category: 'DOCTORAL',
        name: 'Ayush Ranjan',
        status: 'Current',
        tenure: 'Autumn 2026 –',
        startYear: '2026',
        endYear: 'current',
        researchArea: 'Crop Disease Modelling',
        qualification: 'M.Tech Remote Sensing, BIT Mesra, Ranchi',
        thesisTitle: null,
        graduatingYear: null,
        currentJob: null,
        email: 'ayushranjan_phd@iitkgp.ac.in',
        imageUrl: '/research-group/ayush-ranjan.jpg',
        sortOrder: 15,
      },

      // Postdoc Fellows (1)
      {
        id: 16,
        category: 'POSTDOC',
        name: 'Dr. Vinay S',
        tenure: 'March 2020 – July 2021',
        startYear: '2020',
        endYear: '2021',
        currentJob:
          'Associate Professor, Alva Institute of Technology, Mangalore',
        imageUrl: '/images/rs/14.jpg',
        sortOrder: 1,
      },

      // Predoc Fellows (4)
      {
        id: 17,
        category: 'PREDOC',
        name: 'Sanjana Kumbhare',
        tenure: '2024-2025',
        sortOrder: 1,
      },
      {
        id: 18,
        category: 'PREDOC',
        name: 'Yogeshwari Shankar Bagh',
        tenure: '2026-2027',
        sortOrder: 2,
      },
      {
        id: 19,
        category: 'PREDOC',
        name: 'Jagruti Dasarapu',
        tenure: '2026-2027',
        sortOrder: 3,
      },
      {
        id: 20,
        category: 'PREDOC',
        name: 'Anwesha De',
        tenure: '2026-2027',
        sortOrder: 4,
      },

      // Alumni PG (33)
      ...[
        { name: 'Abhimanyu Akshit Shah', image: '/images/alumni/01_Abhimanyu_Akshit_Shah.jpg' },
        { name: 'Aher Abhishek Yashwant', image: '/images/alumni/02_Aher_Abhishek_Yashwant.jpg' },
        { name: 'Gaurav S', image: '/images/alumni/03_Gaurav_S.jpg' },
        { name: 'Shafia Ahamad', image: '/images/alumni/04_Shafia_Ahamad.jpg' },
        { name: 'Dharini Jha', image: '/images/alumni/05_Dharini_Jha.jpg' },
        { name: 'Mohit Verma', image: '/images/alumni/06_Mohit_Verma.jpg' },
        { name: 'Anusha K', image: '/images/alumni/07_Anusha_K.jpg' },
        { name: 'Lalitha A', image: '/images/alumni/08_Lalitha_A.png' },
        { name: 'Debashree S', image: '/images/alumni/09_Debashree_S.png' },
        { name: 'Sudeep Banad', image: '/images/alumni/10_Sudeep_Banad.jpg' },
        { name: 'Parul Yadav', image: '/images/alumni/11_Parul_Yadav.jpg' },
        { name: 'Nishant RT', image: '/images/alumni/12_Nishant_RT.jpg' },
        { name: 'Vishal S', image: '/images/alumni/13_Vishal_S.jpg' },
        { name: 'Lalit Mudholkar', image: '/images/alumni/14_Lalit_Mudholkar.jpg' },
        { name: 'Gargi Dwivedi', image: '/images/alumni/15_Gargi_Dwivedi.jpg' },
        { name: 'Shantanu Anand', image: '/images/alumni/16_Shantanu_Anand.jpg' },
        { name: 'Harsh', image: '/images/alumni/17_Harsh.jpg' },
        { name: 'Chaitanya', image: '/images/alumni/18_Chaitanya.jpg' },
        { name: 'Dhrubojit', image: '/images/alumni/19_Dhrubojit.jpg' },
        { name: 'Girish', image: '/images/alumni/20_Girish.jpg' },
        { name: 'Navjoth', image: '/images/alumni/21_Navjoth.jpg' },
        { name: 'Praneta N', image: '/images/alumni/22_Praneta_N.webp' },
        { name: 'Vijay Devendra Patil', image: '/images/alumni/23_Vijay_Devendra_Patil.jpg' },
        { name: 'Souvick Sasmal', image: '/images/alumni/24_Souvick_Sasmal.jpg' },
        { name: 'Shubhi Nunna', image: '/images/alumni/25_Shubhi_Nunna.jpg' },
        { name: 'Suchit EP', image: '/images/alumni/26_Suchit_EP.jpg' },
        { name: 'Abhishek C Siva Sai', image: '/images/alumni/27_Abhishek_C_Siva_Sai.jpg' },
        { name: 'Ipshita Jhirwal', image: '/images/alumni/28_Ipshita_Jhirwal.jpg' },
        { name: 'Rutuja Patil', image: '/images/alumni/29_Rutuja_Patil.jpg' },
        { name: 'Angki Pazing', image: '/images/alumni/30_Angki_Pazing.jpg' },
        { name: 'Nikunj Aagar', image: '/images/alumni/31_Nikunj_Aagar.jpeg' },
        { name: 'Vikash Kumar', image: '/images/alumni/32_Vikash_Kumar.jpeg' },
        { name: 'Dipansh Sah', image: '/images/alumni/33_Dipansh_Sah.jpeg' },
      ].map((a, idx) => ({
        id: 21 + idx,
        category: 'ALUMNI_PG' as const,
        name: a.name,
        imageUrl: a.image,
        sortOrder: idx + 1,
      })),

      // Summer Interns (37)
      ...[
        'Dalia Pal',
        'Shreyajyoti Mohanta',
        'Monmi Sarma',
        'Parvati M',
        'Shrawani S',
        'Bhumikha P',
        'Satarupa M',
        'Aishwarya N',
        'Sowmya K Das',
        'Navabharati N',
        'Anshul S',
        'Kamal K',
        'Sarthak k',
        'Viraj T',
        'Shivam U',
        'Sakshi T',
        'Arjav R',
        'Mansi U',
        'Juthi Bhattacharyya',
        'Eekshitha Somisetty',
        'Janhavi Soni',
        'Mohit Kollipara',
        'Jyotishman Chakraborty',
        'Prakriti Gupta',
        'Nameesh',
        'Nandgopal',
        'Durba Das',
        'Debosmita Mondal',
        'Aaditya Anand',
        'Sumit Kumar',
        'Priyanka Karmakar',
        'Anoushka Anand',
        'Rhine Nath',
        'Vignesh M',
        'Krish Dheniya',
        'Pranav Pathak',
        'Sushabhan Majumdar',
      ].map((name, idx) => ({
        id: 60 + idx,
        category: 'INTERN' as const,
        name,
        sortOrder: idx + 1,
      })),
    ],
  },

  publications: {
    items: defaultPublicationsList,
    highlights: rawPublicationHighlights,
    covers: [
      { id: 1, title: 'Publication Cover 1', imageUrl: '/publications/papers/1.jpg', sortOrder: 1 },
      { id: 2, title: 'Publication Cover 2', imageUrl: '/publications/papers/2.gif', sortOrder: 2 },
      { id: 3, title: 'Publication Cover 3', imageUrl: '/publications/papers/3.jpg', sortOrder: 3 },
      { id: 4, title: 'Publication Cover 4', imageUrl: '/publications/papers/4.jpg', sortOrder: 4 },
      { id: 5, title: 'Publication Cover 5', imageUrl: '/publications/papers/5.png', sortOrder: 5 },
      { id: 6, title: 'Publication Cover 6', imageUrl: '/publications/papers/6.png', sortOrder: 6 },
      { id: 7, title: 'Publication Cover 7', imageUrl: '/publications/papers/7.jpg', sortOrder: 7 },
      { id: 8, title: 'Publication Cover 8', imageUrl: '/publications/papers/8.jpg', sortOrder: 8 },
      { id: 9, title: 'Publication Cover 9', imageUrl: '/publications/papers/9.jpg', sortOrder: 9 },
      { id: 10, title: 'Publication Cover 10', imageUrl: '/publications/papers/10.jpg', sortOrder: 10 },
      { id: 11, title: 'Publication Cover 11', imageUrl: '/publications/papers/11.jpg', sortOrder: 11 },
      { id: 12, title: 'Publication Cover 12', imageUrl: '/publications/papers/12.png', sortOrder: 12 },
      { id: 13, title: 'Publication Cover 13', imageUrl: '/publications/papers/13.jpg', sortOrder: 13 },
      { id: 14, title: 'Publication Cover 14', imageUrl: '/publications/papers/14.jpg', sortOrder: 14 },
    ],
  },

  professionalActivities: [
    // Awards (18)
    ...[
      { date: 'June 2002', title: 'Rajyapuraskar Scout(s)' },
      { date: 'Jun 2014', title: 'ISRO STC IISC Grant' },
      { date: 'Jun 2014', title: 'IEEE GRSS Travel Grant' },
      { date: 'Jul 2014', title: 'DST International Travel Grant' },
      { date: 'Nov 2014', title: 'Sahyadri Young Ecologist Award, Lake 2014' },
      { date: 'Oct 2015', title: 'Best Paper Award, OSGIS 2015' },
      { date: 'Oct 2016', title: 'Young Scientist of the Year, NESA' },
      { date: 'December 2016', title: 'Sahyadri Young Researcher Award, Lake 2016' },
      { date: 'January 2017', title: 'Best Paper Award, EcoUrbanism, IIT Kharagpur' },
      { date: 'November 2017', title: 'Best Paper Award, Regional Science Congress' },
      { date: 'Feb 2018', title: 'Best (2nd Prize) Oral Presented Paper, BDCC, IIT Kharagpur' },
      { date: 'Feb 2019', title: 'Best Paper Award, CCIVA, IIT Kharagpur' },
      { date: 'March 2019', title: 'Best Paper Award, International Conference on Smart Cities, Jamia Milia Islamia' },
      { date: 'November 2019', title: 'IEI Young Engineer Award' },
      { date: 'November 2019', title: 'Indian National Geospatial Award 2019 by ISRS' },
      { date: 'July 2021', title: 'Schlich Prize by Indian Forester' },
      { date: 'August 2022', title: 'Faculty Excellence Award (AP) – IIT Kharagpur' },
      { date: 'August 2022', title: 'Best Research Paper in Urban Transport, Sri Lanka Society of Transportation' },
    ].map((a, idx) => ({
      id: idx + 1,
      category: 'AWARD' as const,
      title: a.title,
      subtitle: null,
      date: a.date,
      sortOrder: idx + 1,
    })),

    // Memberships (9)
    ...[
      { organization: 'Institute of Electrical and Electronics Engineers (IEEE)', role: 'Senior Member' },
      { organization: 'Indian Society of Remote Sensing (ISRS)', role: 'Life Member' },
      { organization: 'The Institution of Engineers (India) (IEI)', role: 'MIE, Chartered Engineer' },
      { organization: 'American Geophysical Union (AGU)', role: 'Member' },
      { organization: 'The Indian Science Congress Association (ISCA)', role: 'Life Member' },
      { organization: 'Indian Society of Geomatics', role: 'Life Member' },
      { organization: 'Indian Meteorological Society', role: 'Life Member' },
      { organization: 'The Institute of Doctors Engineers and Scientists (IDES)', role: 'Member' },
      { organization: 'International Association of Engineers (IAENG)', role: 'Member' },
    ].map((m, idx) => ({
      id: 100 + idx,
      category: 'MEMBERSHIP' as const,
      title: m.organization,
      subtitle: m.role,
      date: null,
      sortOrder: idx + 1,
    })),

    // Coordinated Courses (7)
    ...[
      { title: 'Remote Sensing, GIS and Image Processing in Urban Infrastructure Management', detail: 'Autumn / Spring | Credits 3:1:0' },
      { title: 'Virtual Reality Lab', detail: 'Spring | Credits 0:0:4' },
      { title: 'Environmental and Natural Resources Driven Infrastructure Management', detail: 'Spring / Autumn | Credits 3:0:0' },
      { title: 'Simulation Lab', detail: 'Autumn | Credits 0:0:4' },
      { title: 'Environmental Impact Assessment', detail: 'Spring 2017' },
      { title: 'Do It Yourself Lab', detail: '2020 - Present' },
      { title: 'Life Skills', detail: 'Course Coordinator' },
    ].map((c, idx) => ({
      id: 200 + idx,
      category: 'COURSE' as const,
      title: c.title,
      subtitle: c.detail,
      date: null,
      sortOrder: idx + 1,
    })),

    // Editorial Boards (4)
    ...[
      'Scientific Reports – Senior Editor',
      'Indian Journal of Remote Sensing – Subject Editor',
      'PLOS Climate – Subject Editor',
      'ACM Journal on Computing and Sustainable Societies (JCSS) – Area Editor',
    ].map((board, idx) => ({
      id: 300 + idx,
      category: 'EDITORIAL' as const,
      title: board,
      subtitle: null,
      date: null,
      sortOrder: idx + 1,
    })),
  ],

  talksAndTraining: [
    // Conference Roles (12)
    ...[
      { title: '"Urbanisation in India: Through Technology Lenses"', context: 'ICWEES 2025, NIT Puducherry, India', date: 'April 2025', role: 'Keynote Address' },
      { title: '"Geospatial data and its Challenges"', context: "LAKE 2024, Alva's Educational Institute, India", date: 'November 2024', role: 'Keynote Address' },
      { title: '"TH2.R11: Large-Scale Earth Observation Data Management and Feature Extraction from Remote Sensing Images"', context: 'IEEE IGARSS 2023, Pasadena, USA', role: 'Session Chaired' },
      { title: '"Development Model Simulation and Visualisation — A process of developing a Decision Support System"', context: 'Lake 2020, Indian Institute of Science, Bangalore, India', date: '30 December 2020', role: 'Keynote Address' },
      { title: '"Modelling and development of Urban corridors in India"', context: 'APN Indo China workshop, Chongqing, China', date: '10 May 2017', role: 'Featured Address' },
      { title: '"Vision towards development of an Urban observatory – IIT Kharagpur"', context: "Lake 2016, Alva's College, Moodabidri, Karnataka, India", date: '29 December 2016', role: 'Keynote Address' },
      { title: 'Science and Education in Innovit 20xv', context: 'Sri Aurobindo College for Women, Bangalore, India', date: '1 September 2015', role: 'Chief Guest' },
      { title: '"Technology and Nature" — insight into urban world using Space Technologies', context: '2nd National Conference on Recent Advances in Computer Sciences (NCRACS-2015), Sri Krishna College of Engineering and Technology, Coimbatore, India', date: '16 April 2015', role: 'Keynote Address' },
      { title: 'Theme 2: Research advances in computer technology', context: '2nd National Conference on Recent Advances in Computer Sciences (NCRACS-2015), Sri Krishna College of Engineering and Technology, Coimbatore, India', role: 'Session Chaired' },
      { title: '"Modelling and Geo-visualisation of Urban Growth"', context: 'Lake 2014, Sirsi, Karnataka, India', date: '15 November 2014', role: 'Keynote Address' },
      { title: 'Theme: Urban Dynamics', context: 'Lake 2014, Conference on Conservation and Sustainable Management of Wetland Ecosystems in Western Ghats, Parisara Auditorium, Swarnavalli, Sirsi, Uttara Kannada, Karnataka, India', role: 'Session Chaired' },
      { title: 'Theme 13: Open-source GIS, applications of Geo informatics in conservation and management', context: 'CiSTUP Seminar Hall, Lake 2010: Wetlands, Biodiversity and Climate Change, Satish Dhawan Auditorium, Indian Institute of Science, Bangalore', date: '23 December 2010', role: 'Session Chaired' },
    ].map((item, idx) => ({
      id: idx + 1,
      category: 'CONFERENCE_ROLE' as const,
      title: item.title,
      context: item.context,
      date: item.date ?? null,
      role: item.role ?? null,
      sortOrder: idx + 1,
    })),

    // Invited Lectures (40)
    ...[
      { title: '"Fusion of multi resolution data for urban sprawl analysis"', context: 'Open-Source GIS in India Discussion Meeting, Centre for Infrastructure, Sustainable Transport and Urban Planning, Indian Institute of Science, Bangalore, India', date: '16 November 2009' },
      { title: '"Urbanization and Sprawl"', context: "Student's Symposium, Centre for Sustainable Technologies, Indian Institute of Science, Bangalore, India", date: '24 November 2010' },
      { title: '"Geospatial Data Analysis: Techniques and Tools for Resource Management"', context: 'IISc-Microsoft Workshop, KSCST Seminar Hall, Indian Institute of Science, Bangalore, India', date: '9 February 2009' },
      { title: '"Understanding urban dynamics through Landscape indices"', context: 'CES In-house Symposium, New Biological Science Auditorium, Indian Institute of Science, Bangalore', date: '2–3 November 2012' },
      { title: '"Environment modeling and simulation through FOSS"', context: 'Environmental Simulation and Modeling session, NCAR 2010, Hyderabad, India', date: '2010' },
      { title: 'Lectures on Digital Image pre-processing, Satellite data, Remote sensing', context: '"Remote Sensing & GIS", Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: '17–21 September 2010' },
      { title: 'Lectures on Environmental Impact Assessment and EIA documentation and process', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: '23–28 December 2010' },
      { title: 'Lectures on Environmental Management System standards, Environmental Management techniques', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: '23–28 December 2011' },
      { title: 'Lectures on Introduction to GRASS, Introduction to Image fusion', context: '"Free and Open Source Software" in FOSS4G, Centre for Infrastructure, Transportation and Urban Planning, Indian Institute of Science, Bangalore, India', date: '1–5 May 2011' },
      { title: 'Lectures on Life cycle assessment, Environmental Management System standards', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'August–December 2012' },
      { title: '"Urbanisation, Urban sprawl quantification"', context: 'JAYAM College of Engineering, Dharmapuri, Tamil Nadu, India', date: '26–28 June 2012' },
      { title: '"A Bird eye view into remote sensing, image processing and using GRASS"', context: 'KSCA, Bangalore, India', date: '3 November 2012' },
      { title: 'Lectures on Life cycle assessment, Environmental Management System standards', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'August–December 2013' },
      { title: '"Introduction and applications of Remote sensing and Image processing"', context: 'Civil Department, Karunya University, Coimbatore, India', date: '10–13 January 2013' },
      { title: 'Lectures on Introduction to Remote Sensing, free and open source software (GRASS, QGIS)', context: 'Workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools", Indian Institute of Science, Bangalore, India', date: '24–28 February 2014' },
      { title: 'Lectures on "Understanding and reading maps"', context: 'Workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools", Indian Institute of Science, Bangalore, India', date: '25 February 2014' },
      { title: 'Lectures on "Digital Images, Processing and application"', context: 'Workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools", Indian Institute of Science, Bangalore, India', date: '27 February 2014' },
      { title: 'Lectures on "Mapping of Earth Features"', context: 'Workshop on "Water & Environment — Interactive Session with School Teachers", New Bioscience Building, Indian Institute of Science, Bangalore, India', date: '15 February 2014' },
      { title: '"Urban revolution and GHG footprint in India"', context: 'Workshop on "Urban Environmental Issues", organized by CiSTUP, Indian Institute of Science, Bangalore', date: '27–28 February 2015' },
      { title: 'Lectures on Life cycle assessment, Environmental design', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'August–December 2015' },
      { title: '"Smart cities and Unplanned urbanization"', context: 'Civil Engineering, IIT Kanpur, Invited Guest Lecture', date: '23 November 2015' },
      { title: '"Smart cities — Urbanisation, consequence and Mitigation"', context: 'Ranbir and Chitra Gupta School of Infrastructure Design and Management, IIT Kharagpur, Invited Lecture', date: '21 December 2015' },
      { title: 'UK-India Joint Network on Sustainable Cities and Urbanization in India — Urban Observatories for Enhancing the Quality of Urban Life in India', context: 'UK-India Joint Network on Sustainable Cities and Urbanization in India', date: 'September 2016' },
      { title: '"Urban Transformation and Environmental Impact"', context: 'Indian Institute of Science, Bangalore, Invited Guest Lecture in Environmental Management 2019', date: 'December 2019' },
      { title: '"Geographic Information System and Mapping"', context: 'Indian Institute of Science, Bangalore, Invited Lecture in Green Skill Development Program by Ministry of Environment and Forest Under ENVIS program', date: 'January 2020' },
      { title: 'Lectures on Advanced Geoinformatics', context: 'MS. Ramaiah Institute of Technology, Bangalore, Invited Lecture in one week FDP on Advanced Surveying and Geoinformatics', date: '24–29 August 2020' },
      { title: 'Lectures on Environmental Management System standards, Environmental Management techniques', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'August and December 15–20, 2021' },
      { title: 'Lectures on Environmental Management System standards, Life Cycle Assessment', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'August 15–20, 2022' },
      { title: '"Coastal Flood Resilience through Geoinformatics"', context: 'University of Allahabad, Prayagraj, Uttar Pradesh — Lecture in three days workshop on Satellite Earth Observation and Artificial Intelligence Role in Development of Disaster Resilient Infrastructure (EOAIDRI)', date: 'November 2022' },
      { title: 'Geospatial applications in Urban remote sensing using data science', context: 'National Institute of Engineering, Mysore, Karnataka — Lecture in five days online summer school on "New Horizons in Remote Sensing: Basics and Beyond"', date: '8–12 August 2023' },
      { title: 'Lectures on Environmental Management System standards, Life Cycle Assessment', context: '"Environmental Management" Internet Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'August 15–20, 2023' },
      { title: '"Geoinformatics in Urban and Environmental planning — Applications and assessments"', context: '"Advances in Landslide Risk Assessment & Mitigation," funded by DRDO, DST, GoI., JSS Academy of Technical Education, Bangalore', date: '12–13 September 2023' },
      { title: '"Urban geoinformatics for SDG\'s"', context: "World GIS Day, Alva's Institute of Engineering & Technology", date: '15 November 2023' },
      { title: '"Usage of Public Spaces and impact of Climate Change and worsening Air Quality on Young Children"', context: 'Organised by ICLEI, Celebration Hall, Novotel Hotel, Guwahati', date: '28 November 2023' },
      { title: '"Data and Cities"', context: 'Organised by SPA Foundation for Innovation and Research for Social Transformation', date: '19 March 2024' },
      { title: '"Geospatial intelligence can enhance urban governance and drive sustainable urban development"', context: 'Invited talk and round table organised by Indian Institute of Technology Tirupati Navavishkar I-Hub Foundation (IITTNiF) and the National Institute of Urban Affairs (NIUA)', date: '5 April 2025' },
      { title: 'Invited Lectures in "Advances and application of Remote Sensing technologies in Real life"', context: 'Faculty Development Programme (FDP) on "AICE 2025: Advances in Intelligent Civil Engineering", Department of Civil Engineering, Madanapalle Institute of Technology & Science (MITS)', date: 'September 2025' },
      { title: 'Lectures on Environmental Management System standards, Life Cycle Assessment', context: '"Environmental Management" Internet-Based Distance Education Courses, Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: 'September 2025' },
      { title: '"Urban growth — Lenses from the sky"', context: 'Department of Geography, GeoUbva 2026, Varanasi, India', date: 'January 2026' },
      { title: '"Geospatial Analytics in Urban assessment"', context: 'Two-Day National Workshop on Geospatial Data Analytics using Machine Learning, Department of CSE, BIT Mesra, Jharkhand, India', date: 'February 2026' },
    ].map((item, idx) => ({
      id: 100 + idx,
      category: 'INVITED_LECTURE' as const,
      title: item.title,
      context: item.context,
      date: item.date ?? null,
      role: null,
      sortOrder: idx + 1,
    })),

    // Courses Conducted (15)
    ...[
      { title: 'GSDP 2019-20: Green Skill Development Programme: Valuation of Ecosystem Goods and Services', context: 'Technical resource faculty, Indian Institute of Science, Bangalore, India', date: '25 Feb – 10 Mar 2020' },
      { title: 'GSDP 2019-20: Green Skill Development Programme: Valuation of Ecosystem Goods and Services', context: 'Technical resource faculty, Indian Institute of Science, Bangalore, India', date: '1–15 January 2020' },
      { title: 'GIAN course on "Smart Urban Multimodal Transport Planning, Operations and Management"', context: 'With Prof. Brian Park, University of Virginia, USA. IIT Kharagpur, India', date: '8–12 July 2019' },
      { title: 'AICTE workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools"', context: 'Technical resource faculty, Indian Institute of Science, Bangalore, India', date: '28–31 May 2019' },
      { title: 'TEQUIP workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools"', context: 'Technical resource faculty, Indian Institute of Science, Bangalore, India', date: '28–31 May 2018' },
      { title: 'AICTE workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools in Urban management"', context: 'Indian Institute of Technology Kharagpur, India', date: '28 Feb – 3 Mar 2019' },
      { title: 'GIAN course on "Land Cover Land Use change and its Impacts on Climate"', context: 'With Prof. Atul Jain, University of Illinois, USA. IIT Kharagpur, India', date: '29 Oct – 2 Nov 2018' },
      { title: 'Workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools"', context: 'Technical resource faculty, Indian Institute of Science, Bangalore, India', date: '24–28 February 2014' },
      { title: '"Geoinformatics: An introduction"', context: 'IIITM-K, Interaction with M.Tech Students, Trivandrum, Kerala', date: '23–24 August 2013' },
      { title: '"Introduction to Remotely sensed data, GIS and processing"', context: 'Faculty, RVR & JC College of Engineering, Guntur, Andhra Pradesh, India', date: '2–5 June 2013' },
      { title: '"Use of GRASS in Image Analysis"', context: 'Technical resource person, IGTA 2012, IIT Bombay, Mumbai, India', date: '12–13 April 2012' },
      { title: '"Remote sensing and GIS"', context: 'Faculty, KITS College of Engineering, Guntur, Andhra Pradesh, India', date: '10–15 November 2012' },
      { title: 'Free and Open Source Software for geo informatics', context: 'Organised and technical resource person, CiSTUP, Indian Institute of Science, Bangalore — lectures on GRASS, Google Earth Engine, Remote sensing, Image Processing', date: '1–5 April 2015' },
      { title: 'Biodiversity Awareness Workshop using Open Source Geospatial (FOSS4G) Tools', context: 'CCE Lecture Hall, Indian Institute of Science, Bangalore', date: '20 August 2015' },
      { title: 'Free & Open Source Geospatial Technologies (FOSS4G) for Urban Environment Applications', context: 'CCE Lecture Hall, Indian Institute of Science, Bangalore — lectures on Open source software, GRASS, Google Earth Engine, Remote sensing, Image Processing', date: '21–24 August 2015' },
    ].map((item, idx) => ({
      id: 200 + idx,
      category: 'COURSE_CONDUCTED' as const,
      title: item.title,
      context: item.context,
      date: item.date ?? null,
      role: null,
      sortOrder: idx + 1,
    })),

    // Hands-on Training / Workshops (10)
    ...[
      { title: "Technical training Programme for Bihar Govt — Geospatial data overview, UAV's and analysis", context: 'Organised by Department of Architecture and Planning, IIT Kharagpur', date: '12–17 February 2025' },
      { title: 'Technical training Programme for Bihar Govt — Geospatial data overview and analysis', context: 'Organised by Department of Architecture and Planning, IIT Kharagpur', date: '12–17 January 2025' },
      { title: 'Workshop on "Big data for better governance — Promoting data-driven policy making and governance in West Bengal"', context: 'West Bengal', date: '28–29 November 2017' },
      { title: 'Preparatory workshop on Water Urbanism in Kolkata', context: 'With Columbia University, USA', date: 'October 2016' },
      { title: 'Using GRASS and QGIS', context: 'Workshop on "Remote Sensing & GIS", Centre for Continuing Education, Indian Institute of Science, Bangalore, India', date: '17–21 September 2010' },
      { title: 'Using open source software', context: 'KITS College of Engineering, Guntur, Andhra Pradesh, India', date: '10–15 November 2012' },
      { title: 'Using open source software for environmental impact assessment', context: 'RVR & JC College of Engineering, Guntur, Andhra Pradesh, India', date: '2–5 June 2013' },
      { title: 'Using GRASS and QGIS', context: 'Workshop on "Using Free and Open Source Geospatial (FOSS4G) Tools", Indian Institute of Science, Bangalore, India', date: '27 February 2014' },
      { title: 'Image processing and applications in urban management using GRASS and R', context: 'CiSTUP, Indian Institute of Science, Bangalore', date: '1–5 April 2015' },
      { title: 'Using GRASS, a quantum open source in urban application(s)', context: 'Workshop on Free & Open Source Geospatial Technologies (FOSS4G) for Urban Environment Applications, Indian Institute of Science, Bangalore, India', date: '23 August 2015' },
    ].map((item, idx) => ({
      id: 300 + idx,
      category: 'HANDS_ON_WORKSHOP' as const,
      title: item.title,
      context: item.context,
      date: item.date ?? null,
      role: null,
      sortOrder: idx + 1,
    })),

    // Popular Talks (2)
    ...[
      { title: 'Tres(s)passing', context: 'TV interview organized by Public TV on work based on assessment of number of trees using spatial data', date: '27 October 2014' },
      { title: 'Science in education — mentoring and attracting new talents in science', context: 'Program organized by All India Radio', date: '21 February 2015' },
    ].map((item, idx) => ({
      id: 400 + idx,
      category: 'POPULAR_TALK' as const,
      title: item.title,
      context: item.context,
      date: item.date ?? null,
      role: null,
      sortOrder: idx + 1,
    })),

    // Popular Articles (3)
    ...[
      { text: 'Ramachandra, T.V., Bharath, S., Vinay, S., Bharath, H.A., 2020. Mitigation of Carbon Footprint, Sustainable living, Yojana, 50(1), Pp 36–41' },
      { text: 'Jefferey M. Sellers, Bharath Aithal, Huang Jingnan, Uttam Kumar, Mingjun Peng, T. V. Ramachandra and Liu Yong, 2014. Mega-Regional Development and Environmental Change in China and India, APN Science Bulletin, Issue 4, pp. 116–118, UIESTF' },
      { text: 'Ramachandra, T.V., Bharath, H.A., 2014. Geo-visualisation of Urbanisation in Greater Bangalore, Geospatial world — India geospatial digest, September 2014 issue.' },
    ].map((item, idx) => ({
      id: 500 + idx,
      category: 'POPULAR_ARTICLE' as const,
      title: item.text,
      context: null,
      date: null,
      role: null,
      sortOrder: idx + 1,
    })),

    // Organized Conferences (16)
    ...[
      { title: 'Lake 2010: Wetlands, Biodiversity and Climate Change', context: 'Main organiser: Indian Institute of Science', date: '22–24 December 2010' },
      { title: 'Lake 2012: Conservation and Management of Wetland Ecosystems', context: 'Main organiser: Indian Institute of Science', date: '6–8 November 2012' },
      { title: 'Lake 2014: Conservation and Sustainable Management of Wetland Ecosystems in Western Ghats', context: 'Main organiser: Indian Institute of Science', date: '13–15 November 2014' },
      { title: 'International Symposium on Water Urbanism and Infrastructure Development in Eco-Sensitive Zones', context: 'Organised by RCGSIDM, IIT Kharagpur', date: '5–6 January 2017' },
      { title: 'ICNDE 2018: International Conference on the Networked Digital Earth', context: 'Organised by Indian Institute of Technology Kharagpur, India and Northeastern University, USA', date: '7–9 March 2018' },
      { title: 'Lake 2018: Conference on Conservation and Sustainable Management of Riverine Ecosystems', context: 'Main organiser: Indian Institute of Science', date: '22–25 November 2018' },
      { title: 'Symposium on Infrastructure Development and Management for Future Cities', context: 'Main organiser: Indian Institute of Technology Kharagpur', date: '17–18 April 2019' },
      { title: 'Lake 2020: Conference on Ecosystem Structure, Function, Goods and Services', context: 'Main organiser: Indian Institute of Science' },
      { title: 'SPARC 2021: Shared urban mobility systems — Virtual webinar series', context: 'Virtual webinar series', date: 'December 2021' },
      { title: 'Lake 2022: Conservation of Wetlands — Ecosystem-based Adaptation of Climate Change', context: 'Main organizer: Indian Institute of Science', date: '28–30 December 2022' },
      { title: 'GISTAM 2023, 9th International Conference on Geographical Information Systems Theory, Applications and Management', context: 'Angers, France' },
      { title: 'IBSR 2023: Annual Conference on Infrastructure and Built Environment: Towards Sustainable and Resilient Societies', context: 'Main organiser: Indian Institute of Technology Kharagpur', date: '2–4 February 2023' },
      { title: 'IBSR 2024: Annual Conference on Infrastructure and Built Environment: Towards Sustainable and Resilient Societies', context: 'Main organiser: Indian Institute of Technology Kharagpur', date: '7–9 March 2024' },
      { title: 'GISTAM 2024, 10th International Conference on Geographical Information Systems Theory, Applications and Management', context: 'Angers, France' },
      { title: 'Geoprocessing 2024, The Sixteenth International Conference on Advances in Satellite and Space Communications', context: 'Technical Program Committee Member, Spain' },
      { title: 'Geoprocessing 2025 & SPACOMM 2025, The Seventeenth International Conference on Advances in Satellite and Space Communications', context: 'Technical Program Committee, Spain' },
    ].map((item, idx) => ({
      id: 600 + idx,
      category: 'ORGANIZED_CONFERENCE' as const,
      title: item.title,
      context: item.context,
      date: item.date ?? null,
      role: null,
      sortOrder: idx + 1,
    })),
  ],
};
