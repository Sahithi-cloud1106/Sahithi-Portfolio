/* global React */
// Portfolio — full résumé-driven sections rendered below the cinematic hero.
// Sections: About, Experience, Skills, Work, Credentials, Achievements, Contact.

const { useRef, useEffect, useState } = React;

/* ---------- scroll-reveal helper ---------- */
function Reveal({ children, className = "", style = {}, delay = 0, as = "div" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (ents) => { ents.forEach((e) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }); },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return React.createElement(as, {
    ref, className: "reveal " + (seen ? "in " : "") + className,
    style: { transitionDelay: delay + "ms", ...style },
  }, children);
}

function SecHead({ num, kicker, title, note }) {
  return React.createElement(
    Reveal, { as: "header", className: "sec-head" },
    React.createElement("div", null,
      React.createElement("p", { className: "kicker" },
        React.createElement("span", { className: "num" }, num), kicker),
      React.createElement("h2", { className: "sec-title" }, title)),
    note && React.createElement("p", { className: "sec-note" }, note)
  );
}

/* ============================================================ DATA */
const EXPERIENCE = [
  {
    co: "Infosys Ltd.",
    role: "Associate Consultant",
    dt: "Dec 2024 — Present",
    loc: "Hyderabad, India",
    roles: [
      { label: "AWS IAM Admin · AWS COE Lab", bullets: [
        "Managed IAM users, groups & roles with fine-grained <b>least-privilege</b> policies across multi-account environments; enforced <b>MFA org-wide</b>.",
        "Automated IAM provisioning with Terraform & CloudFormation, cutting manual effort by <em>65%</em>.",
        "Audited and remediated <b>40+ overprivileged roles</b> to meet CIS & SOC2 benchmarks; generated CloudTrail compliance reports.",
      ]},
      { label: "LogicMonitor SME", bullets: [
        "Owned end-to-end LogicMonitor configuration; onboarded <b>150+ devices</b>, cloud resources & services with collectors, datasources & PropertySources.",
        "Built executive dashboards (SLA, latency, availability) and tuned alert rules & escalation chains, reducing alert noise by <em>55%</em>.",
        "Integrated with ServiceNow for automated incident tickets, cutting <b>MTTA by 35%</b>; built custom LM Exchange modules & Groovy EventSources.",
      ]},
      { label: "BAU Admin · AGI", bullets: [
        "Ran daily health checks ensuring <b>100% monitoring coverage</b>; enforced RBAC and team-level visibility controls.",
        "Performed capacity planning & trend analysis, proactively flagging resource-saturation risk within SLA windows.",
      ]},
    ],
  },
  {
    co: "Tata Consultancy Services",
    role: "Asst. Systems Engineer",
    dt: "Oct 2021 — Nov 2024",
    loc: "Hyderabad · Client: The Home Depot",
    roles: [
      { label: null, bullets: [
        "Designed & maintained high-availability AWS infrastructure — EC2, S3, RDS, VPC, IAM, ELB, Route 53 & Auto Scaling.",
        "Built Jenkins <b>CI/CD pipelines</b> for 10+ microservices with multi-branch strategies, reducing release cycle time by <em>40%</em>.",
        "Provisioned repeatable environments with <b>Terraform & CloudFormation</b>; deployed containers on Docker & Kubernetes (EKS) with <b>zero-downtime</b> rolling updates.",
        "Hardened security posture with WAF, GuardDuty, Security Hub, NACLs & ACM, achieving a <em>30%</em> drop in incidents.",
        "Migrated on-prem VMs to EC2 via AWS Application Migration Service; automated log rotation, AMI snapshots & cost reporting with Python & Bash.",
      ]},
    ],
  },
];

const SKILLS = [
  { h: "Cloud & Compute", items: ["AWS", "EC2", "S3", "RDS", "Lambda", "EKS", "ECS", "Auto Scaling", "ELB"] },
  { h: "Networking", items: ["VPC", "Route 53", "ALB / NLB", "NACLs", "Security Groups", "VPN", "DNS"] },
  { h: "IaC & CI/CD", items: ["Terraform", "CloudFormation", "Jenkins", "GitLab CI/CD", "GitHub Actions", "ArgoCD"] },
  { h: "Containers", items: ["Docker", "Kubernetes (EKS)", "Helm", "Container Registry"] },
  { h: "Monitoring & Observability", items: ["LogicMonitor — SME", "CloudWatch", "CloudTrail", "ELK Stack", "ServiceNow"], sme: "LogicMonitor — SME" },
  { h: "Security & Compliance", items: ["IAM", "WAF", "GuardDuty", "Security Hub", "ACM", "MFA", "Inspector", "SOC2 / CIS"] },
  { h: "Scripting & Tooling", items: ["Python", "Bash", "Git / GitHub", "SonarQube", "MGN / CloudEndure", "Cost Explorer"] },
];

const PROJECTS = [
  { name: "Enterprise LogicMonitor Deployment & SME Ownership", client: "Infosys",
    desc: "Full-lifecycle monitoring across hybrid AWS + on-prem infrastructure with custom collectors and a single pane of glass.",
    tags: ["150+ resources", "−35% MTTA", "−55% noise"] },
  { name: "AWS CI/CD Pipeline Modernization", client: "TCS · The Home Depot",
    desc: "Re-engineered manual deploys into Jenkins pipelines with smoke tests & rollback gates for 10+ microservices.",
    tags: ["Jenkins", "10+ services", "−40% deploy"] },
  { name: "IAM Governance & Compliance Automation", client: "Infosys · AWS COE Lab",
    desc: "Terraform-driven IAM provisioning and CloudTrail-based audit reporting aligned to SOC2 & CIS benchmarks.",
    tags: ["Terraform", "−65% setup", "SOC2 / CIS"] },
  { name: "AWS Infrastructure Security Hardening", client: "TCS · The Home Depot",
    desc: "WAF rule sets, GuardDuty detection & Security Hub standards with least-privilege NACLs and automated SSL renewal.",
    tags: ["WAF · GuardDuty", "Security Hub", "−30% incidents"] },
];

const CERTS = [
  { name: "AWS Certified Cloud Practitioner", sub: "Amazon Web Services", tag: "CLF-C02" },
  { name: "LogicMonitor Certified Professional", sub: "LogicMonitor", tag: "LMCP" },
  { name: "LogicMonitor Certified Associate", sub: "LogicMonitor", tag: "LMCA" },
  { name: "Microsoft Azure Fundamentals", sub: "Microsoft", tag: "AZ-900" },
  { name: "DevSecOps Fundamentals", sub: "Hands-on demos", tag: "DevSecOps" },
];
const EDU = [
  { name: "Master of Computer Applications", sub: "IGNOU", tag: "2024" },
  { name: "Bachelor of Computer Applications", sub: "Rayalaseema University, AP", tag: "2021" },
];

const ACH = [
  { n: ["30", "%"], pre: "−", d: "Reduction in security incidents at The Home Depot via WAF, GuardDuty & Security Hub." },
  { n: ["65", "%"], pre: "−", d: "Faster IAM provisioning through Terraform automation at Infosys." },
  { n: ["55", "%"], pre: "−", d: "Less LogicMonitor alert noise from systematic threshold tuning." },
  { n: ["35", "%"], pre: "−", d: "Lower MTTA by integrating LogicMonitor with ServiceNow." },
  { n: ["10", "+"], pre: "", d: "Services shipped with zero-downtime Jenkins blue-green deployments." },
  { n: ["40", "+"], pre: "", d: "Overprivileged IAM roles remediated to CIS & SOC2 compliance." },
];

/* ============================================================ NAV */
function Nav({ t }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.62);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const go = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 4, behavior: "smooth" });
  };
  const links = [["about", "About"], ["experience", "Experience"], ["skills", "Skills"], ["work", "Work"], ["contact", "Contact"]];
  return React.createElement(
    "nav", { className: "nav" + (show ? " show" : "") },
    React.createElement("a", { className: "nav__brand", href: "#top", onClick: (e) => go(e, "top") },
      React.createElement("span", { className: "mk" }, "SK"), "Sahithi Kaluvakolanu"),
    React.createElement("div", { className: "nav__links" },
      links.map(([id, label]) =>
        React.createElement("a", { key: id, href: "#" + id, onClick: (e) => go(e, id) }, label))),
    React.createElement("a", { className: "nav__cta", href: "mailto:" + t.email, onClick: (e) => go(e, "contact") }, "Get in touch")
  );
}

/* ============================================================ PORTFOLIO */
function Portfolio({ t, innerRef }) {
  return React.createElement(
    React.Fragment, null,
    React.createElement(Nav, { t }),
    React.createElement(
      "div", { className: "content", ref: innerRef },

      /* ---------- ABOUT ---------- */
      React.createElement(
        "section", { className: "section", id: "about", "data-screen-label": "About" },
        React.createElement(SecHead, { num: "01 /", kicker: "About", title: "Profile", note: "AWS DevOps · Cloud Infrastructure · LogicMonitor SME" }),
        React.createElement(
          "div", { className: "about-grid" },
          React.createElement(Reveal, { as: "p", className: "lead" },
            "I build cloud platforms that are ", React.createElement("span", { className: "accent" }, "scalable, secure"),
            ", and quietly self-running."),
          React.createElement(
            Reveal, { className: "about-body", delay: 80 },
            React.createElement("div", null,
              React.createElement("p", { dangerouslySetInnerHTML: { __html: "Results-oriented <b>AWS DevOps Engineer</b> and <b>LogicMonitor SME</b> with 5 years designing, automating, and managing scalable cloud infrastructure across <b>Infosys</b> and <b>TCS / The Home Depot</b>." } }),
              React.createElement("p", { dangerouslySetInnerHTML: { __html: "My work spans CI/CD pipeline engineering, AWS security & compliance, infrastructure-as-code, and enterprise-grade monitoring — with a track record of reducing security incidents, sharpening observability, and unblocking development teams through automation." } })),
            React.createElement("div", { className: "about-side" },
              [["Role", "Associate Consultant, Infosys"], ["Base", "Hyderabad, India"], ["Focus", "AWS · DevOps · Observability"], ["Email", null]].map(([k, v], i) =>
                React.createElement("div", { className: "row", key: i },
                  React.createElement("span", { className: "k" }, k),
                  React.createElement("span", { className: "v" }, v || React.createElement("a", { href: "mailto:" + t.email }, t.email))))
            )
          ),
          React.createElement(
            Reveal, { className: "stat-strip", delay: 120 },
            [["5", "", "Years experience"], ["2", "", "Enterprise clients"], ["150", "+", "Devices monitored"], ["5", "", "Certifications"]].map(([n, u, l], i) =>
              React.createElement("div", { className: "stat", key: i },
                React.createElement("div", { className: "n" }, n, React.createElement("span", { className: "u" }, u)),
                React.createElement("div", { className: "l" }, l)))
          )
        )
      ),

      /* ---------- EXPERIENCE ---------- */
      React.createElement(
        "section", { className: "section", id: "experience", "data-screen-label": "Experience" },
        React.createElement(SecHead, { num: "02 /", kicker: "Experience", title: "Where I've\nshipped", note: "2021 — Present" }),
        EXPERIENCE.map((x, i) =>
          React.createElement(
            Reveal, { as: "article", className: "exp-item", key: i, delay: i * 60 },
            React.createElement("div", { className: "exp-meta" },
              React.createElement("h3", { className: "co" }, x.co),
              React.createElement("p", { className: "ro" }, x.role),
              React.createElement("p", { className: "dt" }, x.dt),
              React.createElement("p", { className: "loc" }, x.loc)),
            React.createElement("div", { className: "exp-roles" },
              x.roles.map((r, j) =>
                React.createElement("div", { className: "role-block", key: j },
                  r.label && React.createElement("p", { className: "rb-label" }, r.label),
                  React.createElement("ul", { className: "exp-list" },
                    r.bullets.map((b, k) =>
                      React.createElement("li", { key: k, dangerouslySetInnerHTML: { __html: b } }))))))
          )
        )
      ),

      /* ---------- SKILLS ---------- */
      React.createElement(
        "section", { className: "section", id: "skills", "data-screen-label": "Skills" },
        React.createElement(SecHead, { num: "03 /", kicker: "Capabilities", title: "Toolkit", note: "Hands-on, production-grade" }),
        React.createElement(
          Reveal, { className: "skills-grid" },
          SKILLS.map((c, i) =>
            React.createElement("div", { className: "skill-cat", key: i },
              React.createElement("h3", null, React.createElement("span", { className: "ix" }, String(i + 1).padStart(2, "0")), c.h),
              React.createElement("div", { className: "chips" },
                c.items.map((it, j) =>
                  React.createElement("span", { className: "chip" + (it === c.sme ? " sme" : ""), key: j }, it)))))
        )
      ),

      /* ---------- WORK ---------- */
      React.createElement(
        "section", { className: "section", id: "work", "data-screen-label": "Selected Work" },
        React.createElement(SecHead, { num: "04 /", kicker: "Selected Work", title: "Built to scale,\nautomated to last.", note: "Key projects" }),
        React.createElement(
          "div", null,
          PROJECTS.map((p, i) =>
            React.createElement(
              Reveal, { as: "a", className: "proj proj--detail", key: i, delay: i * 50,
                style: { display: "grid" } },
              React.createElement("span", { className: "proj__idx" }, String(i + 1).padStart(2, "0")),
              React.createElement("div", null,
                React.createElement("h3", { className: "proj__name" }, p.name),
                React.createElement("p", { className: "proj__desc" }, p.desc)),
              React.createElement("span", { className: "proj__client" }, p.client),
              React.createElement("div", { className: "proj__tags" },
                p.tags.map((tg, j) =>
                  React.createElement("span", { className: "tag" + (j === p.tags.length - 1 ? " tag--cool" : ""), key: j }, tg))))
          )
        )
      ),

      /* ---------- CREDENTIALS ---------- */
      React.createElement(
        "section", { className: "section", id: "credentials", "data-screen-label": "Credentials" },
        React.createElement(SecHead, { num: "05 /", kicker: "Credentials", title: "Certified\n& educated", note: "Verified expertise" }),
        React.createElement(
          Reveal, { className: "cred-grid" },
          React.createElement("div", { className: "cred-col" },
            React.createElement("h3", null, "Certifications"),
            CERTS.map((c, i) =>
              React.createElement("div", { className: "cred-row", key: i },
                React.createElement("div", null,
                  React.createElement("div", { className: "cr-name" }, c.name),
                  React.createElement("div", { className: "cr-sub" }, c.sub)),
                React.createElement("span", { className: "cr-tag" }, c.tag)))),
          React.createElement("div", { className: "cred-col" },
            React.createElement("h3", null, "Education"),
            EDU.map((c, i) =>
              React.createElement("div", { className: "cred-row", key: i },
                React.createElement("div", null,
                  React.createElement("div", { className: "cr-name" }, c.name),
                  React.createElement("div", { className: "cr-sub" }, c.sub)),
                React.createElement("span", { className: "cr-tag" }, c.tag))))
        )
      ),

      /* ---------- ACHIEVEMENTS ---------- */
      React.createElement(
        "section", { className: "section", id: "impact", "data-screen-label": "Impact" },
        React.createElement(SecHead, { num: "06 /", kicker: "Impact", title: "Numbers that\nmoved", note: "Measured outcomes" }),
        React.createElement(
          "div", { className: "ach-grid" },
          ACH.map((a, i) =>
            React.createElement(Reveal, { className: "ach", key: i, delay: (i % 3) * 70 },
              React.createElement("div", { className: "n" }, a.pre, a.n[0], React.createElement("span", { className: "u" }, a.n[1])),
              React.createElement("p", { className: "d" }, a.d)))
        )
      ),

      /* ---------- CONTACT ---------- */
      React.createElement(
        "section", { className: "section contact-sec", id: "contact", "data-screen-label": "Contact" },
        React.createElement(SecHead, { num: "07 /", kicker: "Contact", title: "Let's talk", note: "Open to opportunities" }),
        React.createElement(Reveal, { as: "p", className: "big" },
          "Let's build something ", React.createElement("a", { href: "mailto:" + t.email }, "resilient"), "."),
        React.createElement(Reveal, { className: "contact-links", delay: 80 },
          React.createElement("a", { className: "clink", href: "mailto:" + t.email },
            React.createElement("span", { className: "dot" }), t.email),
          React.createElement("a", { className: "clink", href: "tel:" + t.phone.replace(/\s/g, "") }, t.phone),
          React.createElement("a", { className: "clink", href: "https://" + t.linkedin, target: "_blank", rel: "noopener" }, "LinkedIn ↗"),
          React.createElement("span", { className: "clink" }, t.location)),
        React.createElement("div", { className: "foot" },
          React.createElement("span", null, "© 2026 Sahithi Kaluvakolanu"),
          React.createElement("span", null, "AWS DevOps · LogicMonitor SME"))
      )
    )
  );
}

window.Portfolio = Portfolio;
