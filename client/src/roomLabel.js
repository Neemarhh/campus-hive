export const roomLabel = (r) =>
  r.type === "shared room" && r.peoplePerRoom > 1
    ? `shared room (${r.peoplePerRoom} per room)`
    : r.type;