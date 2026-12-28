import { ArrowUpRight, RotateCcw } from "lucide-react";
import { projects } from "./content";

const inventory = [
  "M358 72 Q325 49 358 27 L1032 25 Q1082 49 1033 74Z",
  "M363 46l12 4 -11 10 21 -10 -22 -7M510 51l63 -1m24 0h58m24 -2h63m19 2h78m18 1h51M952 33h81q34 17 0 33h-81q-23 -15 0 -33",
  "M424 268Q701 261 976 267M474 357Q710 353 925 355",
  "M553 405l282 -3M568 431l245 1M588 467h85q45 23 0 44h-90q-47 -22 5 -44M721 492h95m13 -9v18l-7 -8m7 8l7 -8",
  "M523 794L697 710 878 790 700 878Z M523 795v14l176 76 180 -80v-16M700 877v9",
  "M550 751L700 681 847 753 701 821Z M550 752v14l150 68 147 -68v-13",
  "M590 697L699 642 813 696 700 750Z M590 697v12l110 53 113 -56v-10",
  "M656 654l44 -22 43 22 -43 23Z M656 654v45l44 22 43 -22v-45M700 676v45M682 640l44 23v15l-10 5v-16l-44 -22M666 679l18 8m-18 -1l14 6",
  "M491 742l29 -15 31 15 -31 15Z M491 742v27l29 14 31 -14v-27M520 756v27M849 741l29 -15 30 15 -29 14Z M849 741v25l29 14 30 -14v-25M879 755v25",
  "M500 766C105 949 1289 917 919 765M902 734Q858 679 753 686M649 685Q536 704 514 726",
  "M313 637l98 -12 4 41 -111 13 -4 -39zM949 588l164 16 -3 35 -162 -15Z M406 831l122 11 -4 35 -124 -13Z M917 834l110 -16 5 33 -116 19Z",
  "M621 367Q739 353 922 363L672 375",
];
const agent = [
  "M0 65Q620 62 1400 66M56 20h24v24h-24zM61 39l8 -14 8 14M529 33h40m19 0h65m20 0h48m19 0h83m14 0h64m25 0h77",
  "M1044 14h151v34h-151Z M1206 14h135v34h-135Z",
  "M326 251Q694 245 1072 252M409 342Q691 337 980 343",
  "M455 396l490 -1M518 425h364M499 477h158v48h-158ZM672 477h228v48h-228Z",
  "M170 401Q161 402 161 431L161 452Q161 463 180 463H381Q396 463 396 446V414Q396 399 380 399Z M185 413h30v31h-30zM230 423h108m-108 17h138",
  "M1336 483c0 54 -74 49 -76 4 -2 -51 71 -52 76 -4M1259 503Q1212 497 1300 461T1335 493M28 162l63 18 -16 51 -63 -15Z",
  "M220 900L220 603Q221 581 244 581H1157Q1180 581 1180 604L1181 900M949 583L950 900M219 628H950",
  "M245 605h46m18 0h68m22 0h40M251 614l33 -1 M969 606h56M983 642l7 7 11 -13m12 5h87m-124 38h120",
  "M260 662h37m6 0h85m10 0h60m7 0h46M261 707h108m-88 25h45m11 0h118m-172 24h49m11 0h83m-144 24h57m10 0h169m-237 24h88m12 0h126M262 825h13M260 875h315",
  "M207 750q-71 -28 -102 8M120 737l-18 21 29 8",
  "M474 263Q801 244 1078 261L692 268",
];
export default function Study({ i }: { i: number }) {
  const [title, copy, url] = projects[i];
  function seek(end: boolean) {
    const leaf = document.getElementById(i ? "sdk" : "work")!;
    const view = leaf.querySelector(".viewport")!.clientHeight;
    if (!end) leaf.dispatchEvent(new Event("replay", { bubbles: true }));
    window.scrollTo({
      top: leaf.offsetTop + (end ? leaf.offsetHeight - view * 0.93 : 0),
      behavior: end ? "smooth" : "instant",
    });
  }
  return (
    <section className="showcase">
      <small>
        0{i + 1} / Selected work　 ·　 {i ? "Developer tools" : "Inventory"}
      </small>
      <article>
        <div>
          <h2>{title}</h2>
          <p>{copy}</p>
          <a className="external" href={url} target="_blank" rel="noreferrer">
            Visit {title}
            <ArrowUpRight size={19} />
          </a>
        </div>
        <div className="studyFrame">
          <a
            className="drawing"
            target="_blank"
            rel="noreferrer"
            href={url}
            aria-label={"Open " + title}
          >
            <svg viewBox="0 0 1400 900" aria-hidden="true">
              <g className="pencil">
                {(i ? agent : inventory).map((d, k) => (
                  <path
                    key={d}
                    d={d}
                    pathLength="1"
                    stroke={k >= (i ? 9 : 10) ? "#c73a24" : "#292d33"}
                    strokeWidth={k >= (i ? 9 : 10) ? 6 : 4}
                  />
                ))}
              </g>
              <g className="lettering" textAnchor="middle">
                <text x={i ? 161 : 438} y="64" fontSize="43">
                  {i ? "ABZ Agent" : "BakarFlow"}
                </text>
                <text x="700" y="249" fontSize="111">
                  {i ? "The Enterprise Agent" : "Know what you"}
                </text>
                <text x="700" y="340" fontSize="111">
                  {i ? "Build & Runtime" : "can promise."}
                </text>
                {i && (
                  <text x="310" y="433" fontSize="34">
                    Lightweight
                  </text>
                )}
              </g>
            </svg>
            <img
              src={i ? "/abzagent.jpg" : "/bakarflow.jpg"}
              alt={title + " homepage"}
            />
          </a>
          <div className="scrub">
            <button onClick={() => seek(false)}>
              <RotateCcw size={15} /> Redraw sketch
            </button>
            <button onClick={() => seek(true)}>Reveal project ↓</button>
          </div>
        </div>
      </article>
      <a className="nextLeaf" href={i ? "#archive" : "#sdk"}>
        {i ? "More projects" : "Next · ABZ Agent SDK"} →
      </a>
    </section>
  );
}
