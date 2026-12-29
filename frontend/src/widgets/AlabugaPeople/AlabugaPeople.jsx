import "./AlabugaPeople.scss";

const PEOPLE_LIST = [
  { id: 1, name: "Тимур Шагивалеев", role: "Генеральный директор ОЭЗ «Алабуга»" },
  { id: 2, name: "Эльвира Фомина", role: "Образовательный кластер «Алабуга»" },
  { id: 3, name: "Артём Галиев", role: "Кадровое направление ОЭЗ" },
  { id: 4, name: "Никита Пенькевич", role: "Руководитель аппарата гендиректора" },
];

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

export function AlabugaPeople() {
  return (
    <div className="sidebar-box">
      <h3>Люди и гости Алабуги</h3>
      <div className="people-list">
        {PEOPLE_LIST.map((person) => (
          <div key={person.id} className="person-item">
            <div className="avatar">{getInitials(person.name)}</div>
            <div className="person-info">
              <span className="person-name">{person.name}</span>
              <span className="person-role">{person.role}</span>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="all-people-btn"
        onClick={() => alert("Раздел со всеми участниками в разработке")}
      >
        Все 11 человек
      </button>
    </div>
  );
}
