const supabase = require('../_lib/supabase');
const { toClientShape } = require('../_lib/shape');

module.exports = async (req, res) => {
  const { id } = req.query;

  if (req.method === 'PATCH') {
    const { status } = req.body || {};
    if (!status) return res.status(400).json({ error: 'Missing status' });

    const { data, error } = await supabase
      .from('complaints')
      .update({ status })
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'Complaint not found' });
    return res.status(200).json(toClientShape(data));
  }

  if (req.method === 'DELETE') {
    const { error } = await supabase.from('complaints').delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(204).end();
  }

  res.setHeader('Allow', 'PATCH, DELETE');
  return res.status(405).end('Method Not Allowed');
};
