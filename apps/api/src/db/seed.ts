import { supabase } from '../config/supabase.js';

async function seed() {
  console.log('Seeding database...');

  // Create test users via Supabase Auth
  const users = [
    { email: 'requester@test.com', password: 'password123', display_name: 'Alice Requester', role: 'requester', zip_code: '10001' },
    { email: 'owner@test.com', password: 'password123', display_name: 'Bob PrinterOwner', role: 'printer_owner', zip_code: '10002' },
    { email: 'both@test.com', password: 'password123', display_name: 'Charlie Both', role: 'both', zip_code: '10001' },
  ];

  const createdUsers: string[] = [];

  for (const user of users) {
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
    });

    if (authError) {
      console.log(`User ${user.email} may already exist:`, authError.message);
      continue;
    }

    const { error: profileError } = await supabase.from('users').insert({
      id: authData.user.id,
      email: user.email,
      display_name: user.display_name,
      role: user.role,
      zip_code: user.zip_code,
    });

    if (profileError) {
      console.error(`Failed to create profile for ${user.email}:`, profileError.message);
      continue;
    }

    createdUsers.push(authData.user.id);
    console.log(`Created user: ${user.email} (${authData.user.id})`);
  }

  if (createdUsers.length < 2) {
    console.log('Not enough users created to seed additional data. Done.');
    return;
  }

  const [requesterId, ownerId] = createdUsers;

  // Create a printer for the owner
  const { data: printer } = await supabase.from('printers').insert({
    owner_id: ownerId,
    name: 'Prusa MK4',
    printer_type: 'FDM',
    build_volume_x: 250,
    build_volume_y: 210,
    build_volume_z: 220,
    materials: ['PLA', 'PETG', 'ABS'],
    zip_code: '10002',
  }).select().single();

  if (printer) {
    console.log(`Created printer: ${printer.name}`);

    // Create a sample job
    const { data: job } = await supabase.from('jobs').insert({
      requester_id: requesterId,
      title: 'Custom Phone Stand',
      description: 'Need a phone stand with adjustable angle. Should fit phones up to 6.7 inches. Prefer PLA material in black or dark gray.',
      budget_min: 15,
      budget_max: 35,
      zip_code: '10001',
    }).select().single();

    if (job) {
      console.log(`Created job: ${job.title}`);

      // Create a bid
      const { data: bid } = await supabase.from('bids').insert({
        job_id: job.id,
        printer_owner_id: ownerId,
        printer_id: printer.id,
        price: 25,
        estimated_days: 3,
        message: 'I can print this on my Prusa MK4 in black PLA. Should come out great!',
      }).select().single();

      if (bid) console.log(`Created bid: $${bid.price}`);
    }
  }

  console.log('\nSeed data created successfully!');
  console.log('Test accounts:');
  users.forEach(u => console.log(`  ${u.email} / ${u.password} (${u.role})`));
}

seed().catch(console.error);
