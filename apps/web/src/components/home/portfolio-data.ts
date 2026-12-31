export const sections = [
	{ id: 'work', label: 'Work', color: '#ff7e4d' },
	{ id: 'archive', label: 'Skills', color: '#fff5b5' },
	{ id: 'about', label: 'About', color: '#cae5f0' },
	{ id: 'contact', label: 'Contact', color: '#ffd6ec' },
] as const;

export type Section = typeof sections[number]['id'];

export const portfolioOwner = {
	name: 'Ahsan Khan',
	profession: 'Software Engineer & Developer',
	titleLines: ['Software Engineer /', 'Developer'],
	mobileTitleLines: ['Software', 'Engineer /', 'Developer'],
	tagline: 'Think logically. Build creatively.',
	location: 'Noida — India',
	email: 'er.ahsan.dev@gmail.com',
	phone: { label: '+91 9696202329', url: 'tel:+919696202329' },
	resume: 'https://drive.google.com/file/d/1s3oetOymh3iX3Gvr5No7k_FKlE8BTRfA/view?usp=drive_link',
	socialLinks: [
		{ label: 'LinkedIn', url: 'https://www.linkedin.com/in/ahsan-khan-b7114b314/' },
		{ label: 'Instagram', url: 'https://www.instagram.com/ahsan_khan_38?jplx=MXNraWhqMHcwMjNoZA%3D%3D&utm_source=qr' },
		{ label: 'GitHub', url: 'https://github.com/Ahsan20059/' },
	],
};

export const portfolioDescription = 'Ahsan Khan is a software developer and UI design enthusiast based in Noida, India, building full-stack applications, AI-powered solutions, and creative digital experiences.';

export type Project = {
	slug: string;
	title: string;
	type: string;
	role: string;
	lead: string;
	summary: string;
	overview: string;
	stack: string[];
	screens: [string, ...string[]];
	notes?: string;
	liveUrl?: string;
};

export const projects: Project[] = [
	{
		slug: 'bin-z',
		title: 'BIN-Z',
		liveUrl: 'https://project-binz.vercel.app/',
		type: 'AI / Full Stack / Sustainability',
		role: 'Team Lead and Developer',
		lead: 'AI-Powered Waste Management Platform',
		summary: 'A waste management platform that encourages responsible disposal through AI-powered verification, digital rewards, scrap rates and collection services.',
		overview: 'BIN-Z addresses a gap in waste disposal incentives. Users can submit a video for computer vision verification and earn digital coins for verified activity. The project combines authentication, duplicate submission checks, a leaderboard and service discovery. I led the team and worked on development, AI integration and product planning.',
		stack: ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'Mongoose', 'Python', 'Flask', 'YOLO', 'OpenCV', 'SQLite'],
		screens: ['Waste collection homepage', 'Scrap rates', 'Video verification and digital rewards', 'Pickup and recycling', 'Donations', 'Refurbish and reuse', 'Recycler search', 'Secure data erasure information', 'Community and project information'],
	},
	{
		slug: 'uniset',
		title: 'UNISET',
		liveUrl: 'https://iilm.cloudynxtech.com/',
		type: 'Full Stack / Enterprise Software',
		role: 'Software Developer',
		lead: 'University Inventory & Asset Management System',
		summary: 'A centralized university inventory platform for asset tracking, invoices, maintenance and reporting.',
		overview: 'UNISET brings records for assets, consumables, vendors, invoices, departments and locations into a shared administrative interface. It replaces disconnected records with a relational database and workflows for search, reporting and operational visibility.',
		stack: ['React.js', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'PostgreSQL', 'Supabase', 'Prisma ORM', 'REST APIs'],
		screens: ['Inventory dashboard', 'Dashboard drill-down', 'Financial analysis', 'Invoice search and filters', 'Invoice upload form', 'Incoming bill register', 'Sign-in screen'],
	},
	{
		slug: 'edify',
		title: 'EDIFY',
		liveUrl: 'https://edify-t.vercel.app/MyProfile',
		type: 'AI / Education / Full Stack',
		role: 'Team Lead and Developer',
		lead: 'AI-Powered Centralized Student Activity Management Platform',
		summary: 'A platform for student activity management, certificate verification, academic assistance and institutional reporting.',
		overview: 'EDIFY brings student achievements and verification workflows together in role-based interfaces. Zestra provides a place to ask academic and institutional questions. The broader project includes AI-assisted OCR and reporting support for NAAC and NIRF. I led the team and contributed to full-stack development and AI integration, including Zestra.',
		stack: ['AI-assisted OCR'],
		screens: ['Student dashboard', 'Sign-in screen', 'Student portfolio', 'Community feed', 'Faculty dashboard', 'Zestra chatbot', 'Classroom management', 'Account settings'],
	},
	{
		slug: 'attrition-insight',
		title: 'Attrition Insight',
		liveUrl: 'https://employee-attrition-system-anqtawzumjnw4rtekdcnyu.streamlit.app/',
		type: 'Machine Learning / Workforce Analytics',
		role: 'Solo Project',
		lead: 'Employee Attrition Prediction and Risk Scoring',
		summary: 'A Streamlit project for exploring historical workforce patterns and comparing employee attrition models.',
		overview: 'I developed an aggregate dashboard to explore department-level patterns and a model evaluation view for comparing held-out results. The analysis is exploratory and uses historical data.',
		stack: ['Python', 'Streamlit', 'Pandas', 'scikit-learn', 'XGBoost', 'Plotly'],
		screens: ['Aggregate workforce overview', 'Model performance and evaluation'],
	},
	{
		slug: 'student-performance-prediction',
		title: 'Student Performance Prediction',
		liveUrl: 'https://edupro-insights.streamlit.app/',
		type: 'Machine Learning / Data Analysis',
		role: 'Solo Project',
		lead: 'Machine Learning-Based Academic Performance Analysis',
		summary: 'A regression project exploring how academic, behavioral and environmental factors relate to student performance.',
		overview: 'I analyzed factors such as study hours, attendance, prior performance, assignments and test preparation, then compared Linear Regression and Random Forest Regression to explore model behavior and dataset limitations.',
		stack: ['Python', 'scikit-learn', 'Linear Regression', 'Random Forest Regression'],
		screens: ['EduPro Insights analytics overview', 'EduPro Insights category analytics'],
		notes: 'The supplied screenshots show EduPro Insights analytics views. The project summary describes the student performance regression work.',
	},
];

export function projectImage(project: Project, index = 0) {
	const filename = index === 0 ? 'main-thumbnail' : String(index + 1).padStart(2, '0');
	return `/portfolio-assets/projects/${project.slug}/${filename}.webp`;
}
