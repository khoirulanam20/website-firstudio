import { Fragment } from "react";

/** Judul dengan pemenggalan baris dari desain. Di layar kecil baris mengalir biasa. */
export function Lines({ text, always = false }: { text: string; always?: boolean }) {
  return text.split("\n").map((line, index) => (
    <Fragment key={index}>
      {index > 0 && (
        <>
          {" "}
          <br className={always ? undefined : "hidden lg:block"} />
        </>
      )}
      {line}
    </Fragment>
  ));
}
