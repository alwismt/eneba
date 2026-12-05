import categoryPlaystation from "../../assets/images/cat-playstation.jpg";
import categorySteam from "../../assets/images/cat-steam.jpg";
import categoryXbox from "../../assets/images/cat-xbox.jpg";

export function PopularGiftCards() {
  return (
    <section className="mobile-only popular">
      <h2>Popular gift cards</h2>
      <div>
        <img src={categoryPlaystation} alt="PlayStation gift cards" />
        <img src={categorySteam} alt="Steam gift cards" />
        <img src={categoryXbox} alt="Xbox Live gift cards" />
      </div>
    </section>
  );
}
