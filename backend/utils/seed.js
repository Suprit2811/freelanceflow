const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');
const { User, Project, Bid, Task, Review, Notification } = require('../models');

const seed = async () => {
  try {
    console.log('Starting database seed...');
    await sequelize.sync({ force: true });
    console.log('Tables created');

    const hashedPassword = await bcrypt.hash('Demo@123', 12);

    // ── Demo users ──
    const client = await User.create({
      full_name: 'Sarah Johnson', email: 'client@demo.com', password_hash: hashedPassword,
      role: 'client', bio: 'CEO of TechVentures Inc. Looking for talented freelancers to build innovative digital products. We have helped 50+ startups launch their MVPs.',
      location: 'San Francisco, CA', is_active: true, is_email_verified: true,
    }, { hooks: false });

    const freelancer = await User.create({
      full_name: 'Alex Rivera', email: 'freelancer@demo.com', password_hash: hashedPassword,
      role: 'freelancer', bio: 'Full-stack developer with 6+ years building scalable web apps. Passionate about clean code, great UX, and shipping fast. Previously at Stripe and Vercel.',
      skills: ['JavaScript', 'React', 'Node.js', 'TypeScript', 'PostgreSQL', 'AWS', 'Docker'],
      hourly_rate: 85.00, location: 'Austin, TX', is_active: true, is_email_verified: true,
    }, { hooks: false });

    const admin = await User.create({
      full_name: 'Admin User', email: 'admin@demo.com', password_hash: hashedPassword,
      role: 'admin', bio: 'Platform administrator', location: 'New York, NY',
      is_active: true, is_email_verified: true,
    }, { hooks: false });

    const freelancer2 = await User.create({
      full_name: 'Maria Chen', email: 'maria@demo.com', password_hash: hashedPassword,
      role: 'freelancer', bio: 'UI/UX designer and frontend developer specializing in beautiful, user-centric interfaces. 8 years experience with design systems and component libraries.',
      skills: ['Figma', 'React', 'TypeScript', 'Vue.js', 'CSS', 'Adobe XD', 'Tailwind'],
      hourly_rate: 75.00, location: 'Seattle, WA', is_active: true, is_email_verified: true,
    }, { hooks: false });

    const client2 = await User.create({
      full_name: 'James Park', email: 'james@demo.com', password_hash: hashedPassword,
      role: 'client', bio: 'Co-founder at DataPulse Analytics. Building the next generation of business intelligence tools.',
      location: 'Chicago, IL', is_active: true, is_email_verified: true,
    }, { hooks: false });

    const freelancer3 = await User.create({
      full_name: 'Priya Sharma', email: 'priya@demo.com', password_hash: hashedPassword,
      role: 'freelancer', bio: 'Mobile app developer with deep expertise in Flutter and React Native. Published 12 apps on both app stores with 500K+ combined downloads.',
      skills: ['Flutter', 'React Native', 'Dart', 'Swift', 'Kotlin', 'Firebase'],
      hourly_rate: 90.00, location: 'London, UK', is_active: true, is_email_verified: true,
    }, { hooks: false });

    console.log('Demo users created');

    // ── Projects ──
    const projects = await Project.bulkCreate([
      {
        title: 'E-Commerce Platform Redesign', client_id: client.id, category: 'web_development',
        description: 'We need a complete redesign of our e-commerce platform. The current design is outdated and we want a modern, conversion-optimized shopping experience. Must include responsive design, product filtering, cart functionality, and checkout flow. Looking for someone experienced with React and modern CSS. The platform handles about 50K monthly visitors and 2K daily transactions.',
        budget_type: 'fixed', budget_min: 5000, budget_max: 12000, deadline: '2026-07-15',
        status: 'open', required_skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'], experience_level: 'expert',
      },
      {
        title: 'Mobile Fitness Tracking App', client_id: client.id, category: 'mobile_development',
        description: 'Build a cross-platform mobile app for fitness tracking. Features include workout logging, progress charts, social sharing, and integration with wearable devices. Must support both iOS and Android with a single codebase. We have wireframes ready and need development only.',
        budget_type: 'fixed', budget_min: 8000, budget_max: 15000, deadline: '2026-08-20',
        status: 'open', required_skills: ['Flutter', 'Kotlin', 'Swift', 'Firebase'], experience_level: 'intermediate',
      },
      {
        title: 'Brand Identity & Logo Design', client_id: client.id, category: 'design',
        description: 'Looking for a creative designer to develop our complete brand identity package. This includes logo design (primary + variations), color palette, typography guidelines, business cards, letterhead, and social media templates. We are a fintech startup targeting millennials.',
        budget_type: 'fixed', budget_min: 2000, budget_max: 4000, deadline: '2026-06-10',
        status: 'in_progress', required_skills: ['Figma', 'Adobe XD', 'Illustrator'], experience_level: 'expert',
        assigned_freelancer_id: freelancer2.id,
      },
      {
        title: 'Technical Blog Content Creation', client_id: client.id, category: 'writing',
        description: 'We need 20 high-quality technical blog posts about cloud computing, DevOps practices, and modern software architecture. Each post should be 1500-2500 words, SEO-optimized, and include code examples where relevant. Must demonstrate deep technical knowledge.',
        budget_type: 'hourly', budget_min: 40, budget_max: 60, deadline: '2026-09-01',
        status: 'open', required_skills: ['AWS', 'Docker', 'Technical Writing'], experience_level: 'intermediate',
      },
      {
        title: 'Data Analytics Dashboard', client_id: client.id, category: 'data_science',
        description: 'Build a real-time data analytics dashboard for our SaaS platform. Must include interactive charts, filtering capabilities, export functionality, and role-based access. Data comes from our existing REST API. Need someone proficient in React and data visualization libraries.',
        budget_type: 'fixed', budget_min: 6000, budget_max: 10000, deadline: '2026-07-30',
        status: 'completed', required_skills: ['React', 'Python', 'PostgreSQL', 'D3.js'], experience_level: 'expert',
        assigned_freelancer_id: freelancer.id,
      },
      {
        title: 'AI-Powered Customer Support Bot', client_id: client2.id, category: 'web_development',
        description: 'Develop an intelligent customer support chatbot using OpenAI APIs. The bot should handle common queries, escalate complex issues to human agents, and integrate with our Zendesk instance. Must include a modern chat widget for our website and an admin panel for training data management.',
        budget_type: 'fixed', budget_min: 4000, budget_max: 8000, deadline: '2026-08-15',
        status: 'open', required_skills: ['Python', 'Node.js', 'React', 'OpenAI API'], experience_level: 'expert',
      },
      {
        title: 'Marketing Website Redesign', client_id: client2.id, category: 'design',
        description: 'Complete redesign of our corporate marketing website. Need a modern, fast-loading site with animations, testimonial sections, pricing page, and blog. Must be SEO-friendly and score 90+ on Lighthouse. Currently have about 10 pages that need redesigning.',
        budget_type: 'fixed', budget_min: 3000, budget_max: 6000, deadline: '2026-07-01',
        status: 'in_progress', required_skills: ['React', 'Figma', 'CSS', 'SEO'], experience_level: 'intermediate',
        assigned_freelancer_id: freelancer.id,
      },
    ]);

    console.log('Projects created');

    // ── Bids ──
    await Bid.bulkCreate([
      { project_id: projects[0].id, freelancer_id: freelancer.id, bid_amount: 9500, delivery_days: 45,
        cover_letter: 'I have extensive experience building e-commerce platforms with React and Node.js. In my previous role, I redesigned a major retail platform that increased conversions by 35%. My approach includes a discovery phase, wireframing, and iterative development with weekly demos. I am confident I can deliver a world-class shopping experience.',
        status: 'pending' },
      { project_id: projects[0].id, freelancer_id: freelancer2.id, bid_amount: 11000, delivery_days: 60,
        cover_letter: 'As a UI/UX designer and frontend developer, I can deliver both the design and implementation of your e-commerce redesign. I specialize in conversion-optimized interfaces and have worked with several successful online retailers. I would start with user research and competitive analysis before moving into design and development.',
        status: 'pending' },
      { project_id: projects[0].id, freelancer_id: freelancer3.id, bid_amount: 10500, delivery_days: 50,
        cover_letter: 'With 5 years of e-commerce development experience, I understand what drives sales. I have built platforms processing millions in transactions using React, TypeScript, and Node.js. I would bring a mobile-first approach to ensure great experience across all devices. Happy to share my portfolio.',
        status: 'pending' },
      { project_id: projects[1].id, freelancer_id: freelancer3.id, bid_amount: 12000, delivery_days: 75,
        cover_letter: 'Mobile development is my specialty. I have published 12 apps with 500K+ combined downloads. I can build your fitness tracking app using Flutter for maximum performance on both platforms. I have experience integrating with HealthKit and Google Fit APIs.',
        status: 'pending' },
      { project_id: projects[1].id, freelancer_id: freelancer.id, bid_amount: 13000, delivery_days: 90,
        cover_letter: 'I have built several cross-platform mobile applications using React Native and Flutter. My fitness app experience includes integration with Apple HealthKit and Google Fit APIs. I can deliver a polished app with smooth animations and intuitive UX.',
        status: 'pending' },
      { project_id: projects[2].id, freelancer_id: freelancer2.id, bid_amount: 3500, delivery_days: 21,
        cover_letter: 'Brand identity design is my core specialty. I have created brand packages for over 30 startups including several in the fintech space. My process includes mood boards, concept exploration, and multiple revision rounds.',
        status: 'accepted' },
      { project_id: projects[4].id, freelancer_id: freelancer.id, bid_amount: 8500, delivery_days: 40,
        cover_letter: 'Data visualization is one of my strongest skills. I have built dashboards using React and D3.js for enterprise clients handling millions of data points.',
        status: 'accepted' },
      { project_id: projects[5].id, freelancer_id: freelancer.id, bid_amount: 6500, delivery_days: 35,
        cover_letter: 'I have extensive experience with AI/ML integrations and chatbot development. Built two production chatbots using OpenAI APIs that handle 10K+ conversations daily.',
        status: 'pending' },
      { project_id: projects[6].id, freelancer_id: freelancer.id, bid_amount: 4800, delivery_days: 30,
        cover_letter: 'I specialize in high-performance marketing websites with great SEO scores. My last project scored 98 on Lighthouse. I would love to bring that expertise to DataPulse.',
        status: 'accepted' },
    ]);

    console.log('Bids created');

    // ── Tasks ──
    await Task.bulkCreate([
      // Brand Identity project (in_progress)
      { project_id: projects[2].id, title: 'Research & mood board creation', description: 'Analyze competitor branding and create mood boards for client review', assigned_to: freelancer2.id, status: 'completed', priority: 'high', due_date: '2026-05-20', order_index: 0 },
      { project_id: projects[2].id, title: 'Logo concept exploration', description: 'Create 3-5 initial logo concepts based on approved mood board direction', assigned_to: freelancer2.id, status: 'in_review', priority: 'high', due_date: '2026-05-28', order_index: 1 },
      { project_id: projects[2].id, title: 'Color palette & typography', description: 'Define primary and secondary color palettes with typography guidelines', assigned_to: freelancer2.id, status: 'in_progress', priority: 'medium', due_date: '2026-06-02', order_index: 2 },
      { project_id: projects[2].id, title: 'Collateral design', description: 'Design business cards, letterhead, and social media templates', assigned_to: freelancer2.id, status: 'todo', priority: 'medium', due_date: '2026-06-08', order_index: 3 },
      // Data Analytics project (completed)
      { project_id: projects[4].id, title: 'API integration setup', assigned_to: freelancer.id, status: 'completed', priority: 'high', due_date: '2026-05-15', order_index: 0 },
      { project_id: projects[4].id, title: 'Chart components development', assigned_to: freelancer.id, status: 'completed', priority: 'high', due_date: '2026-06-01', order_index: 1 },
      { project_id: projects[4].id, title: 'Export & filtering features', assigned_to: freelancer.id, status: 'completed', priority: 'medium', due_date: '2026-06-15', order_index: 2 },
      { project_id: projects[4].id, title: 'Role-based access control', assigned_to: freelancer.id, status: 'completed', priority: 'high', due_date: '2026-06-20', order_index: 3 },
      // Marketing Website project (in_progress)
      { project_id: projects[6].id, title: 'Design system setup', assigned_to: freelancer.id, status: 'completed', priority: 'high', due_date: '2026-05-25', order_index: 0 },
      { project_id: projects[6].id, title: 'Homepage development', assigned_to: freelancer.id, status: 'in_progress', priority: 'high', due_date: '2026-06-01', order_index: 1 },
      { project_id: projects[6].id, title: 'Pricing & About pages', assigned_to: freelancer.id, status: 'todo', priority: 'medium', due_date: '2026-06-10', order_index: 2 },
      { project_id: projects[6].id, title: 'Blog template & SEO', assigned_to: freelancer.id, status: 'todo', priority: 'medium', due_date: '2026-06-20', order_index: 3 },
    ]);

    console.log('Tasks created');

    // ── Reviews ──
    await Review.bulkCreate([
      { project_id: projects[4].id, reviewer_id: client.id, reviewee_id: freelancer.id, rating: 5,
        comment: 'Alex delivered an exceptional analytics dashboard. The charts are interactive, performant, and exactly what we needed. Communication was outstanding throughout the project. Highly recommended!' },
      { project_id: projects[4].id, reviewer_id: freelancer.id, reviewee_id: client.id, rating: 5,
        comment: 'Sarah was a fantastic client to work with. Clear requirements, prompt feedback, and fair budget. Would love to work together again on future projects.' },
    ]);

    console.log('Reviews created');

    // ── Notifications ──
    await Notification.bulkCreate([
      { user_id: client.id, title: 'New Bid Received', message: 'Alex Rivera submitted a bid of $9,500 on "E-Commerce Platform Redesign"', type: 'bid_received', is_read: false, reference_id: projects[0].id },
      { user_id: client.id, title: 'New Bid Received', message: 'Maria Chen submitted a bid of $11,000 on "E-Commerce Platform Redesign"', type: 'bid_received', is_read: true, reference_id: projects[0].id },
      { user_id: client.id, title: 'New Bid Received', message: 'Priya Sharma submitted a bid of $10,500 on "E-Commerce Platform Redesign"', type: 'bid_received', is_read: false, reference_id: projects[0].id },
      { user_id: freelancer2.id, title: 'Bid Accepted!', message: 'Your bid on "Brand Identity & Logo Design" has been accepted!', type: 'bid_accepted', is_read: true, reference_id: projects[2].id },
      { user_id: freelancer.id, title: 'Project Completed', message: 'The project "Data Analytics Dashboard" has been marked as completed.', type: 'project_completed', is_read: false, reference_id: projects[4].id },
      { user_id: client.id, title: 'Task Updated', message: 'Maria Chen updated "Logo concept exploration" to In Review.', type: 'task_updated', is_read: false, reference_id: projects[2].id },
      { user_id: freelancer.id, title: 'New Review', message: 'Sarah Johnson left you a 5-star review on "Data Analytics Dashboard"', type: 'new_review', is_read: false, reference_id: projects[4].id },
      { user_id: client.id, title: 'New Review', message: 'Alex Rivera left you a 5-star review on "Data Analytics Dashboard"', type: 'new_review', is_read: false, reference_id: projects[4].id },
      { user_id: freelancer.id, title: 'Bid Accepted!', message: 'Your bid on "Marketing Website Redesign" has been accepted!', type: 'bid_accepted', is_read: true, reference_id: projects[6].id },
    ]);

    console.log('Notifications created');
    console.log('\nDatabase seeded successfully!');
    console.log('\nDemo Accounts:');
    console.log('  Client:     client@demo.com     / Demo@123');
    console.log('  Freelancer: freelancer@demo.com  / Demo@123');
    console.log('  Admin:      admin@demo.com       / Demo@123');
    console.log('  Client 2:   james@demo.com       / Demo@123');
    console.log('  Freelancer: maria@demo.com        / Demo@123');
    console.log('  Freelancer: priya@demo.com        / Demo@123\n');

    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seed();
