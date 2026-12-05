import type { Benefit } from "../../types/marketplace";
import { Icon } from "../common/Icon";

export function Benefits({ benefits }: { benefits: Benefit[] }) {
  return (
    <section className="benefits">
      <h2>Why shop on Eneba?</h2>
      <div>
        {benefits.map((benefit) => (
          <article key={benefit.title}>
            <Icon name={benefit.icon} size={34} />
            <span>
              <strong>{benefit.title}</strong>
              <small>{benefit.description}</small>
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
