// Converts a Supabase row (snake_case) into the shape the frontend already expects (camelCase).
function toClientShape(row) {
  return {
    id: row.id,
    citizenName: row.citizen_name,
    category: row.category,
    location: row.location,
    description: row.description,
    image: row.image,
    date: row.date,
    status: row.status
  };
}

module.exports = { toClientShape };
