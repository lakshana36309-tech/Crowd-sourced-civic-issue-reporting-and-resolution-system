const supabase = require('./_lib/supabase');
const { toClientShape } = require('./_lib/shape');

module.exports = async (req, res) => {
  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data.map(toClientShape));
  }

  if (req.method === 'POST') {
    const { citizenName, category, location, description, image } = req.body || {};

    if (!citizenName || !category || !location || !description) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const { data, error } = await supabase
      .from('complaints')
      .insert({
        citizen_name: citizenName,
        category,
        location,
        description,
        image: image || ''
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(toClientShape(data));
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).end('Method Not Allowed');
};
