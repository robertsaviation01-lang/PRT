const STORAGE_KEY = "prt-programme-action-list-state-v1";
const DEFAULT_START_DATE = "2026-05-01";
const PLANNING_MODE_MASTER_LOCKED = "master-locked";
const PLANNING_MODE_SHIFT_ALL = "shift-all";
const MAX_DOCUMENT_UPLOAD_BYTES = 5 * 1024 * 1024;
const TASK_ID_ALIASES = {
  "SCH-00": "T0-01",
  "GOV-01": "PM-D1",
  "GOV-02": "PM-D2",
  "GOV-03": "PM-D3",
  "GOV-04": "PM-D4",
  "GOV-05": "PM-D5",
  "SUP-01": "PM-D7",
  "SUP-02": "PM-D4",
  "CMP-01": "AC1-01",
  "PH2-01": "AC1-02",
  "PH3-01": "AC1-03",
  "PH4-01": "AC1-04",
  "CMP-03": "AC2-01",
  "PH2-03": "AC2-02",
  "PH2-02": "AC2-03",
  "PH3-02": "AC2-04",
  "PH4-03": "AC2-05",
  "CMP-04": "AC3-01",
  "PH2-04": "AC3-02",
  "CMP-02": "AC3-03",
  "PH4-02": "AC3-04",
  "PH4-04": "AC3-05"
};

const baseTasks = [
  {
    id: "PM-D1",
    title: "KoM Agenda and Presentation",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 20,
    dependsOn: [],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: KoM agenda and presentation due T0 + 20 calendar days.",
    deliverable: "PM-D1"
  },
  {
    id: "PM-D2",
    title: "Project Management Plan (PMP + IMS and control plans)",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 30,
    dependsOn: ["PM-D1"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: PM-D2 at KoM, T0 + 30 calendar days.",
    deliverable: "PM-D2"
  },
  {
    id: "PM-D3",
    title: "KoM Minutes of Meeting",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 40,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: KoM minutes due T0 + 40 calendar days.",
    deliverable: "PM-D3"
  },
  {
    id: "PM-D4",
    title: "Project Status Report (IPR cycle)",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 92,
    recurrenceMonths: 3,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: every 3 months from T0 (IPR cadence).",
    deliverable: "PM-D4"
  },
  {
    id: "PM-D5",
    title: "Agenda IPR and Presentation",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 82,
    recurrenceMonths: 3,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: due 10 calendar days before each IPR.",
    deliverable: "PM-D5"
  },
  {
    id: "PM-D6",
    title: "IPR Minutes of Meeting",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 97,
    recurrenceMonths: 3,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: due 5 calendar days after each IPR.",
    deliverable: "PM-D6"
  },
  {
    id: "PM-D7",
    title: "Helicopter Bi-Weekly Report",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 0,
    recurrenceDays: 14,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: every 2 weeks from T0.",
    deliverable: "PM-D7"
  },
  {
    id: "PM-D8",
    title: "Helicopter Production Report",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 0,
    occurrenceDates: ["2026-05-01", "2026-09-30", "2027-06-25"],
    dependsOn: ["PM-D2"],
    source: ["SOW", "PRT Aircraft Dates"],
    detail: "Page 10 SOW deliverable table: one report per aircraft, aligned to AC1/AC2/AC3 starts.",
    deliverable: "PM-D8"
  },
  {
    id: "PM-D9",
    title: "PO Management Report",
    phase: "Project Management",
    owner: "Contractor",
    durationDays: 1,
    startOffsetDays: 82,
    recurrenceMonths: 3,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Page 10 SOW deliverable table: due 10 calendar days before each IPR.",
    deliverable: "PM-D9"
  },
  {
    id: "T0-01",
    title: "T0 Contract award window",
    phase: "Schedule Baseline",
    owner: "AceHawk PM",
    durationDays: 1,
    startOffsetDays: 0,
    dependsOn: [],
    source: ["PRT Aircraft Dates"],
    detail: "T0 baseline anchor from selected contract start date.",
    deliverable: "T0 baseline"
  },
  {
    id: "AC1-01",
    title: "AC1 Call-Off PO DSP-5 Permanent Export Application",
    phase: "Compliance",
    owner: "Export Compliance",
    durationDays: 2,
    startOffsetDays: 0,
    fixedStartDate: "2026-05-01",
    fixedEndDate: "2026-05-02",
    dependsOn: ["T0-01", "CP-01"],
    source: ["PRT Aircraft Dates", "Export Checklist"],
    detail: "Direct line mapping from workbook row for aircraft 1 call-off and DSP-5 application window.",
    deliverable: "AC1 call-off and export application"
  },
  {
    id: "AC1-02",
    title: "AC1 Systems Modification and Shipment",
    phase: "Modification",
    owner: "Production Lead",
    durationDays: 124,
    startOffsetDays: 0,
    fixedStartDate: "2026-05-01",
    fixedEndDate: "2026-09-01",
    dependsOn: ["AC1-01"],
    source: ["PRT Aircraft Dates", "SOW", "Annex 3", "Annex 4"],
    detail: "Direct line mapping from workbook row for aircraft 1 systems modification and shipment.",
    deliverable: "AC1 systems modification"
  },
  {
    id: "PH1-01",
    title: "Release tasking order and offer cycle for phase 1",
    phase: "Tasking",
    owner: "Contracts",
    durationDays: 30,
    startOffsetDays: 0,
    dependsOn: ["PM-D2"],
    source: ["SOW"],
    detail: "Tasking order, contractor offer, customer approval and NSPA purchase order.",
    deliverable: "PH1-D1 to PH1-D4"
  },
  {
    id: "CP-01",
    title: "CP-01 Tasking Order received for AC1 from NSPA/PRT",
    phase: "Critical Path",
    owner: "Contracts",
    durationDays: 1,
    startOffsetDays: 0,
    fixedStartDate: "2026-05-01",
    fixedEndDate: "2026-05-01",
    dependsOn: ["PH1-01"],
    source: ["SOW", "PRT"],
    detail: "Mandatory gate for AC1: no purchase activity proceeds before formal Tasking Order receipt.",
    deliverable: "AC1 Tasking Order Gate"
  },
  {
    id: "CP-02",
    title: "CP-02 Tasking Order received for AC2 from NSPA/PRT",
    phase: "Critical Path",
    owner: "Contracts",
    durationDays: 1,
    startOffsetDays: 0,
    fixedStartDate: "2026-09-30",
    fixedEndDate: "2026-09-30",
    dependsOn: ["PH1-01", "AC1-04"],
    source: ["SOW", "PRT"],
    detail: "Mandatory gate for AC2: no purchase activity proceeds before formal Tasking Order receipt.",
    deliverable: "AC2 Tasking Order Gate"
  },
  {
    id: "CP-03",
    title: "CP-03 Tasking Order received for AC3 from NSPA/PRT",
    phase: "Critical Path",
    owner: "Contracts",
    durationDays: 1,
    startOffsetDays: 0,
    fixedStartDate: "2027-06-25",
    fixedEndDate: "2027-06-25",
    dependsOn: ["PH1-01", "AC2-05"],
    source: ["SOW", "PRT"],
    detail: "Mandatory gate for AC3: no purchase activity proceeds before formal Tasking Order receipt.",
    deliverable: "AC3 Tasking Order Gate"
  },
  {
    id: "PH1-02",
    title: "Procure long lead parts, spares and GSE",
    phase: "Tasking",
    owner: "Supply Chain",
    durationDays: 90,
    startOffsetDays: 30,
    dependsOn: ["PH1-01"],
    source: ["PMP", "SOW"],
    detail: "Order helicopter components, mission equipment parts, initial spares and peculiar GSE.",
    deliverable: "Long lead procurement"
  },
  {
    id: "AC2-03",
    title: "AC2 Enter Systems Modification",
    phase: "Modification",
    owner: "Engineering",
    durationDays: 96,
    startOffsetDays: 276,
    fixedStartDate: "2027-02-01",
    fixedEndDate: "2027-05-07",
    dependsOn: ["AC2-02"],
    source: ["PRT Aircraft Dates", "SOW", "Annex 4"],
    detail: "Direct line mapping from workbook row for aircraft 2 systems modification window.",
    deliverable: "AC2 systems modification"
  },
  {
    id: "AC1-03",
    title: "AC1 Ground and Air Test",
    phase: "Testing",
    owner: "Flight Test",
    durationDays: 20,
    startOffsetDays: 124,
    fixedStartDate: "2026-09-02",
    fixedEndDate: "2026-09-21",
    dependsOn: ["AC1-02"],
    source: ["PRT Aircraft Dates", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 1 ground and air test window.",
    deliverable: "AC1 test complete"
  },
  {
    id: "AC2-04",
    title: "AC2 Ground and Air Test",
    phase: "Testing",
    owner: "Flight Test",
    durationDays: 20,
    startOffsetDays: 371,
    fixedStartDate: "2027-05-07",
    fixedEndDate: "2027-05-26",
    dependsOn: ["AC2-03"],
    source: ["PRT Aircraft Dates", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 2 ground and air test window.",
    deliverable: "AC2 test complete"
  },
  {
    id: "AC1-04",
    title: "AC1 Final Preparation and Transfer",
    phase: "Transfer",
    owner: "Delivery Lead",
    durationDays: 11,
    startOffsetDays: 142,
    fixedStartDate: "2026-09-20",
    fixedEndDate: "2026-09-30",
    dependsOn: ["AC1-03"],
    source: ["PRT Aircraft Dates", "Annex 3", "Annex 4", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 1 final preparation and transfer.",
    deliverable: "AC1 transfer complete"
  },
  {
    id: "AC3-04",
    title: "AC3 Ground and Air Test",
    phase: "Testing",
    owner: "Flight Test",
    durationDays: 27,
    startOffsetDays: 639,
    fixedStartDate: "2028-01-30",
    fixedEndDate: "2028-02-25",
    dependsOn: ["AC3-03"],
    source: ["PRT Aircraft Dates", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 3 ground and air test window.",
    deliverable: "AC3 test complete"
  },
  {
    id: "AC2-01",
    title: "AC2 Call-Off PO DSP-5 Permanent Export Application",
    phase: "Compliance",
    owner: "Export Compliance",
    durationDays: 78,
    startOffsetDays: 152,
    fixedStartDate: "2026-09-30",
    fixedEndDate: "2026-12-16",
    dependsOn: ["AC1-01", "CP-02"],
    source: ["PRT Aircraft Dates", "Export Checklist"],
    detail: "Direct line mapping from workbook row for aircraft 2 call-off and DSP-5 application window.",
    deliverable: "AC2 call-off and export application"
  },
  {
    id: "AC2-02",
    title: "AC2 PMI 1 / PMI 2",
    phase: "Modification",
    owner: "Production Lead",
    durationDays: 148,
    startOffsetDays: 153,
    fixedStartDate: "2026-10-01",
    fixedEndDate: "2027-02-25",
    dependsOn: ["AC2-01"],
    source: ["PRT Aircraft Dates", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 2 PMI 1 / PMI 2 window.",
    deliverable: "AC2 PMI complete"
  },
  {
    id: "AC2-05",
    title: "AC2 Final Prep, Shipment and Transfer",
    phase: "Transfer",
    owner: "Delivery Lead",
    durationDays: 32,
    startOffsetDays: 389,
    fixedStartDate: "2027-05-25",
    fixedEndDate: "2027-06-25",
    dependsOn: ["AC2-04"],
    source: ["PRT Aircraft Dates", "Annex 3", "Annex 4", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 2 final preparation, shipment and transfer.",
    deliverable: "AC2 transfer complete"
  },
  {
    id: "AC3-01",
    title: "AC3 Call-Off PO DSP-5 Permanent Export Application",
    phase: "Compliance",
    owner: "Export Compliance",
    durationDays: 83,
    startOffsetDays: 420,
    fixedStartDate: "2027-06-25",
    fixedEndDate: "2027-09-15",
    dependsOn: ["AC2-05", "CP-03"],
    source: ["PRT Aircraft Dates", "Export Checklist"],
    detail: "Direct line mapping from workbook row for aircraft 3 call-off and DSP-5 application window.",
    deliverable: "AC3 call-off and export application"
  },
  {
    id: "AC3-02",
    title: "AC3 PMI 1 / PMI 2",
    phase: "Modification",
    owner: "Production Lead",
    durationDays: 149,
    startOffsetDays: 420,
    fixedStartDate: "2027-06-25",
    fixedEndDate: "2027-11-20",
    dependsOn: ["AC3-01"],
    source: ["PRT Aircraft Dates", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 3 PMI 1 / PMI 2 window.",
    deliverable: "AC3 PMI complete"
  },
  {
    id: "AC3-03",
    title: "AC3 Enter Systems Modification",
    phase: "Modification",
    owner: "Engineering",
    durationDays: 99,
    startOffsetDays: 542,
    fixedStartDate: "2027-10-25",
    fixedEndDate: "2028-01-31",
    dependsOn: ["AC3-02"],
    source: ["PRT Aircraft Dates", "Annex 4", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 3 systems modification window.",
    deliverable: "AC3 systems modification"
  },
  {
    id: "AC3-05",
    title: "AC3 Final Prep, Shipment and Transfer",
    phase: "Transfer",
    owner: "Delivery Lead",
    durationDays: 43,
    startOffsetDays: 663,
    fixedStartDate: "2028-02-23",
    fixedEndDate: "2028-04-05",
    dependsOn: ["AC3-04"],
    source: ["PRT Aircraft Dates", "Annex 3", "Annex 4", "SOW"],
    detail: "Direct line mapping from workbook row for aircraft 3 final preparation, shipment and transfer.",
    deliverable: "AC3 transfer complete"
  },
  {
    id: "SUP-03",
    title: "Deliver property and transportation control plans",
    phase: "Support",
    owner: "Logistics",
    durationDays: 30,
    startOffsetDays: 0,
    dependsOn: ["PM-D2"],
    source: ["PMP", "SOW"],
    detail: "Property management plan and transportation coordination plan.",
    deliverable: "Property and Transport Plans"
  },
  {
    id: "SUP-04",
    title: "Prepare training, manuals and five-year technical publication support",
    phase: "Post-Delivery",
    owner: "Training Lead",
    durationDays: 240,
    startOffsetDays: 365,
    dependsOn: ["AC1-04"],
    source: ["PMP", "SOW"],
    detail: "Flight crew and technician training, materials, certificates and technical manual subscription.",
    deliverable: "Training package"
  },
  {
    id: "SUP-05",
    title: "Stand up CFSR and on-site support in Portugal",
    phase: "Post-Delivery",
    owner: "Support Manager",
    durationDays: 365,
    startOffsetDays: 430,
    dependsOn: ["AC3-05"],
    source: ["PMP", "SOW"],
    detail: "National CFSR support and on-site maintenance support after delivery.",
    deliverable: "CFSR and on-site support"
  }
];

const AIRCRAFT_PHASE_SCHEDULES = [
  {
    aircraft: "AC1",
    contractsGateId: "CP-01",
    sortBase: 205,
    taskingOrderDate: "2026-05-01",
    productionStartDate: "2026-05-01",
    readyForTestDate: "2026-09-02",
    atpFinalizedDate: "2026-09-20",
    transferCompleteDate: "2026-09-30"
  },
  {
    aircraft: "AC2",
    contractsGateId: "CP-02",
    sortBase: 306,
    taskingOrderDate: "2026-09-30",
    productionStartDate: "2026-10-01",
    readyForTestDate: "2027-05-07",
    atpFinalizedDate: "2027-05-25",
    transferCompleteDate: "2027-06-25"
  },
  {
    aircraft: "AC3",
    contractsGateId: "CP-03",
    sortBase: 406,
    taskingOrderDate: "2027-06-25",
    productionStartDate: "2027-06-25",
    readyForTestDate: "2028-01-30",
    atpFinalizedDate: "2028-02-23",
    transferCompleteDate: "2028-04-05"
  }
];

const AIRCRAFT_PHASE_DELIVERABLE_DEFINITIONS = [
  {
    taskSuffix: "PH1-D1",
    deliverable: "PH1-D1",
    title: "Tasking Order (to NSPA)",
    phase: "Tasking",
    owner: "Customer",
    anchor: "taskingOrderDate",
    offsetDays: 0,
    dependsOn: (schedule) => [schedule.contractsGateId],
    detail: "Phase 1 deliverable at T1: Customer official Tasking Order to NSPA."
  },
  {
    taskSuffix: "PH1-D2",
    deliverable: "PH1-D2",
    title: "Offer Covering TO",
    phase: "Tasking",
    owner: "Contractor",
    anchor: "taskingOrderDate",
    offsetDays: 15,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH1-D1`],
    detail: "Phase 1 deliverable at T1 + 15 calendar days."
  },
  {
    taskSuffix: "PH1-D3",
    deliverable: "PH1-D3",
    title: "Customer Approval",
    phase: "Tasking",
    owner: "Customer",
    anchor: "taskingOrderDate",
    offsetDays: 20,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH1-D2`],
    detail: "Phase 1 deliverable at T1 + 20 calendar days."
  },
  {
    taskSuffix: "PH1-D4",
    deliverable: "PH1-D4",
    title: "NSPA Purchase Order",
    phase: "Tasking",
    owner: "NSPA",
    anchor: "taskingOrderDate",
    offsetDays: 30,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH1-D3`],
    detail: "Phase 1 deliverable at T1 + 30 calendar days."
  },
  {
    taskSuffix: "PH2-D1",
    deliverable: "PH2-D1",
    title: "Helicopter Airworthiness Documentation",
    phase: "Modification",
    owner: "Contractor",
    anchor: "productionStartDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH1-D4`],
    detail: "Phase 2 deliverable at T2 production start."
  },
  {
    taskSuffix: "PH2-D2",
    deliverable: "PH2-D2",
    title: "Mission Equipment Airworthiness Documentation",
    phase: "Modification",
    owner: "Contractor",
    anchor: "productionStartDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH2-D1`],
    detail: "Phase 2 deliverable at T2 production start."
  },
  {
    taskSuffix: "PH2-D3",
    deliverable: "PH2-D3",
    title: "Paint Scheme",
    phase: "Modification",
    owner: "Customer",
    anchor: "productionStartDate",
    offsetDays: 90,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH2-D2`],
    detail: "Phase 2 deliverable at T2 + 90 calendar days."
  },
  {
    taskSuffix: "PH2-D4",
    deliverable: "PH2-D4",
    title: "Full System Integration Testing Report",
    phase: "Modification",
    owner: "Contractor",
    anchor: "readyForTestDate",
    offsetDays: -1,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH2-D3`],
    detail: "Phase 2 deliverable assumed one day before Ready for Test so it lands before ground runs, per SOW wording."
  },
  {
    taskSuffix: "PH3-D1",
    deliverable: "PH3-D1",
    title: "Weight and Balance Report",
    phase: "Testing",
    owner: "Contractor",
    anchor: "readyForTestDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH2-D4`],
    detail: "Phase 3 deliverable at Ready for Test."
  },
  {
    taskSuffix: "PH3-D2",
    deliverable: "PH3-D2",
    title: "Documentation Update (Logbook, etc.)",
    phase: "Testing",
    owner: "Contractor",
    anchor: "readyForTestDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH3-D1`],
    detail: "Phase 3 deliverable at Ready for Test."
  },
  {
    taskSuffix: "PH3-D4",
    deliverable: "PH3-D4",
    title: "Helicopter Inventory",
    phase: "Testing",
    owner: "Contractor",
    anchor: "readyForTestDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH3-D2`],
    detail: "Phase 3 deliverable at Ready for Test."
  },
  {
    taskSuffix: "PH3-D5",
    deliverable: "PH3-D5",
    title: "Acceptance Test Procedures (ATP)",
    phase: "Testing",
    owner: "Contractor",
    anchor: "readyForTestDate",
    offsetDays: -45,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH2-D4`],
    detail: "Phase 3 deliverable at Ready for Test minus 45 calendar days."
  },
  {
    taskSuffix: "PH3-D6-S",
    deliverable: "PH3-D6 (Signed)",
    title: "ATP Signed",
    phase: "Testing",
    owner: "Contractor",
    anchor: "atpFinalizedDate",
    offsetDays: -7,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH3-D5`],
    detail: "Phase 3 deliverable aligned to flight test completion, assumed 7 calendar days before ATP finalization."
  },
  {
    taskSuffix: "PH3-D6-C",
    deliverable: "PH3-D6 (Countersigned)",
    title: "ATP Countersigned",
    phase: "Testing",
    owner: "Customer",
    anchor: "atpFinalizedDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH3-D6-S`],
    detail: "Phase 3 deliverable at ATP finalization, representing customer countersignature 7 calendar days after flight test completion."
  },
  {
    taskSuffix: "PH4-D1",
    deliverable: "PH4-D1",
    title: "Helicopter Acceptance Form",
    phase: "Transfer",
    owner: "Customer",
    anchor: "atpFinalizedDate",
    offsetDays: 7,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH3-D6-C`],
    detail: "Phase 4 deliverable at T4 + 7 calendar days."
  },
  {
    taskSuffix: "PH4-D2",
    deliverable: "PH4-D2",
    title: "Inventory Documents",
    phase: "Transfer",
    owner: "Contractor",
    anchor: "atpFinalizedDate",
    offsetDays: 14,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH4-D1`],
    detail: "Phase 4 deliverable at T4 + 14 calendar days."
  },
  {
    taskSuffix: "PH4-D3",
    deliverable: "PH4-D3",
    title: "Helicopter Transfer and Take Over Documents",
    phase: "Transfer",
    owner: "Contractor",
    anchor: "atpFinalizedDate",
    offsetDays: 21,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH4-D2`],
    detail: "Phase 4 deliverable at T4 + 21 calendar days."
  },
  {
    taskSuffix: "PH4-D4",
    deliverable: "PH4-D4",
    title: "Transport PO",
    phase: "Transfer",
    owner: "NSPA",
    anchor: "atpFinalizedDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH4-D1`],
    detail: "Phase 4 deliverable at customer request; shown as a T4 marker pending exact request timing."
  },
  {
    taskSuffix: "PH5-A",
    deliverable: "PH5-a",
    title: "Packaging, Handling, Storage and Transportation (PHS&T)",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH4-D3`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  },
  {
    taskSuffix: "PH5-B",
    deliverable: "PH5-b",
    title: "Technical Publications and Data",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH5-A`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  },
  {
    taskSuffix: "PH5-C",
    deliverable: "PH5-c",
    title: "Helicopter, Mission Equipment, Spares and PGSE",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH5-B`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  },
  {
    taskSuffix: "PH5-D",
    deliverable: "PH5-d",
    title: "Storage",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH5-C`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  },
  {
    taskSuffix: "PH5-E",
    deliverable: "PH5-e",
    title: "Training",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH5-D`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  },
  {
    taskSuffix: "PH5-F",
    deliverable: "PH5-f",
    title: "CFSR",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH5-E`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  },
  {
    taskSuffix: "PH5-G",
    deliverable: "PH5-g",
    title: "On-Site Support",
    phase: "Post-Delivery",
    owner: "Contractor",
    anchor: "transferCompleteDate",
    offsetDays: 0,
    dependsOn: (schedule) => [`${schedule.aircraft}-PH5-F`],
    detail: "Phase 5 post-delivery support category placeholder aligned to transfer completion."
  }
];

function buildAircraftPhaseDeliverableTasks() {
  return AIRCRAFT_PHASE_SCHEDULES.flatMap((schedule) =>
    AIRCRAFT_PHASE_DELIVERABLE_DEFINITIONS.map((definition, index) => {
      const milestoneDate = addDaysToIsoDate(schedule[definition.anchor], definition.offsetDays);
      return {
        id: `${schedule.aircraft}-${definition.taskSuffix}`,
        title: `${schedule.aircraft} ${definition.title}`,
        phase: definition.phase,
        owner: definition.owner,
        durationDays: 1,
        startOffsetDays: 0,
        fixedStartDate: milestoneDate,
        fixedEndDate: milestoneDate,
        dependsOn: definition.dependsOn(schedule),
        source: ["SOW", "PRT Aircraft Dates"],
        detail: definition.detail,
        deliverable: definition.deliverable,
        sortKey: schedule.sortBase + index
      };
    })
  );
}

function addDaysToIsoDate(dateValue, daysToAdd) {
  const date = parseDate(dateValue);
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().slice(0, 10);
}

baseTasks.push(...buildAircraftPhaseDeliverableTasks());

const ownerFilter = document.getElementById("ownerFilter");
const statusFilter = document.getElementById("statusFilter");
const searchInput = document.getElementById("searchInput");
const contractStartDateInput = document.getElementById("contractStartDate");
const planningModeInput = document.getElementById("planningMode");
const taskTableBody = document.getElementById("taskTableBody");
const summaryGrid = document.getElementById("summaryGrid");
const phaseChips = document.getElementById("phaseChips");
const ganttHeader = document.getElementById("ganttHeader");
const ganttBody = document.getElementById("ganttBody");
const exportButton = document.getElementById("exportButton");
const importInput = document.getElementById("importInput");
const resetScheduleButton = document.getElementById("resetScheduleButton");
const syncNowButton = document.getElementById("syncNowButton");
const syncBanner = document.getElementById("syncBanner");
const documentSchemaBadge = document.getElementById("documentSchemaBadge");
const documentSchemaTooltip = document.getElementById("documentSchemaTooltip");
const ac1StatusSelect = document.getElementById("ac1StatusSelect");
const ac2StatusSelect = document.getElementById("ac2StatusSelect");
const ac3StatusSelect = document.getElementById("ac3StatusSelect");

const supportsSharedSync = window.location.protocol.startsWith("http");
const collapsedGroups = new Set();
let syncTimer = null;
let pullTimer = null;
let lastServerVersion = null;
let isApplyingRemoteState = false;
let pendingSync = Promise.resolve();

let state = loadState();

init();

async function init() {
  contractStartDateInput.value = state.contractStartDate;
  planningModeInput.value = state.planningMode;
  populateOwnerFilter();
  renderPhaseChips();
  bindEvents();
  await bootstrapSharedState();
  render();
  registerServiceWorker();
}

function loadState() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return mergeWithDefaults(JSON.parse(stored));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  return loadDefaultState();
}

function saveState(reason) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  queueSharedSync(reason);
}

function bindEvents() {
  contractStartDateInput.addEventListener("change", () => {
    state.contractStartDate = contractStartDateInput.value || DEFAULT_START_DATE;
    saveState("Contract start date updated");
    render();
  });

  planningModeInput.addEventListener("change", () => {
    state.planningMode = normalizePlanningMode(planningModeInput.value);
    saveState("Planning mode updated");
    render();
  });

  ownerFilter.addEventListener("change", () => {
    state.ownerFilter = ownerFilter.value;
    saveState();
    render();
  });

  statusFilter.addEventListener("change", () => {
    state.statusFilter = statusFilter.value;
    saveState();
    render();
  });

  searchInput.addEventListener("input", () => {
    state.searchTerm = searchInput.value.trim().toLowerCase();
    saveState();
    render();
  });

  exportButton.addEventListener("click", exportState);
  importInput.addEventListener("change", importState);
  resetScheduleButton.addEventListener("click", resetSchedule);
  syncNowButton.addEventListener("click", () => queueSharedSync("Manual sync"));
  ac1StatusSelect.addEventListener("change", () => applyAircraftStatus("AC1", ac1StatusSelect.value));
  ac2StatusSelect.addEventListener("change", () => applyAircraftStatus("AC2", ac2StatusSelect.value));
  ac3StatusSelect.addEventListener("change", () => applyAircraftStatus("AC3", ac3StatusSelect.value));

  ganttBody.addEventListener("click", (e) => {
    const header = e.target.closest(".gantt-group-header");
    if (!header) return;
    const key = header.dataset.groupKey;
    if (collapsedGroups.has(key)) {
      collapsedGroups.delete(key);
    } else {
      collapsedGroups.add(key);
    }
    renderGantt(getFilteredTasks());
  });

  taskTableBody.addEventListener("click", handleTableActionClick);
  taskTableBody.addEventListener("change", handleTableFileUpload);

  if (documentSchemaBadge) {
    documentSchemaBadge.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleDocumentSchemaTooltip();
    });

    documentSchemaBadge.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDocumentSchemaTooltip();
      }
    });
  }

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    if (target.closest(".schema-badge-wrap")) {
      return;
    }

    closeDocumentSchemaTooltip();
  });
}

function populateOwnerFilter() {
  const owners = ["all", ...new Set(baseTasks.map((task) => task.owner))];
  ownerFilter.innerHTML = owners
    .map((owner) => `<option value="${owner}">${owner === "all" ? "All" : owner}</option>`)
    .join("");
  ownerFilter.value = state.ownerFilter;
  statusFilter.value = state.statusFilter;
  searchInput.value = state.searchTerm;
}

function renderPhaseChips() {
  const phases = ["all", ...new Set(baseTasks.map((task) => task.phase))];
  phaseChips.innerHTML = phases
    .map((phase) => {
      const active = phase === state.phaseFilter ? "active" : "";
      const label = phase === "all" ? "All phases" : phase;
      return `<button class="phase-chip ${active}" data-phase="${phase}">${label}</button>`;
    })
    .join("");

  phaseChips.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      state.phaseFilter = button.dataset.phase;
      saveState();
      renderPhaseChips();
      render();
    });
  });
}

function getTaskState(taskId) {
  return state.tasks[taskId] || {
    owner: "",
    status: "not-started",
    progress: 0,
    notes: "",
    documents: []
  };
}

function getPlannedDates(task) {
  if (task.fixedStartDate && task.fixedEndDate && state.planningMode !== PLANNING_MODE_SHIFT_ALL) {
    const start = parseDate(task.fixedStartDate);
    const finish = parseDate(task.fixedEndDate);
    return { start, finish };
  }

  if (task.fixedStartDate && task.fixedEndDate && state.planningMode === PLANNING_MODE_SHIFT_ALL) {
    const shiftDays = getContractShiftDays();
    const start = shiftDateByDays(parseDate(task.fixedStartDate), shiftDays);
    const finish = shiftDateByDays(parseDate(task.fixedEndDate), shiftDays);
    return { start, finish };
  }

  const start = parseDate(state.contractStartDate);
  start.setDate(start.getDate() + task.startOffsetDays);
  const finish = new Date(start);
  finish.setDate(finish.getDate() + Math.max(task.durationDays - 1, 0));
  return { start, finish };
}

function getMergedTasks() {
  return baseTasks.map((task) => {
    const runtime = getTaskState(task.id);
    const planned = getPlannedDates(task);
    return {
      ...task,
      ...runtime,
      start: planned.start,
      finish: planned.finish
    };
  });
}

function getFilteredTasks() {
  const term = state.searchTerm;
  return getMergedTasks().filter((task) => {
    const matchesOwner = state.ownerFilter === "all" || task.owner === state.ownerFilter;
    const matchesStatus = state.statusFilter === "all" || task.status === state.statusFilter;
    const matchesPhase = state.phaseFilter === "all" || task.phase === state.phaseFilter;
    const haystack = [task.id, task.title, task.phase, task.owner, task.detail, ...task.source].join(" ").toLowerCase();
    const matchesSearch = !term || haystack.includes(term);
    return matchesOwner && matchesStatus && matchesPhase && matchesSearch;
  }).sort((a, b) => getTaskSortKey(a) - getTaskSortKey(b));
}

function render() {
  const tasks = getFilteredTasks();
  updateAircraftStatusSelectors();
  renderSummary(tasks);
  renderTable(tasks);
  renderGantt(tasks);
}

function renderSummary(tasks) {
  const total = tasks.length;
  const done = tasks.filter((task) => task.status === "done").length;
  const blocked = tasks.filter((task) => task.status === "blocked").length;
  const avgProgress = total ? Math.round(tasks.reduce((sum, task) => sum + Number(task.progress || 0), 0) / total) : 0;
  const latestFinish = tasks.reduce((latest, task) => (task.finish > latest ? task.finish : latest), new Date(`${state.contractStartDate}T00:00:00`));

  const cards = [
    { title: total, text: "Visible actions" },
    { title: `${avgProgress}%`, text: "Average completion" },
    { title: blocked, text: "Blocked tasks" },
    { title: formatDate(latestFinish), text: "Planned programme finish" }
  ];

  summaryGrid.innerHTML = cards
    .map((card) => `<article class="summary-card"><h3>${card.title}</h3><p>${card.text}</p></article>`)
    .join("");
}

function renderTable(tasks) {
  const timelineEnd = tasks.length
    ? tasks.reduce((latest, task) => (task.finish > latest ? task.finish : latest), tasks[0].finish)
    : new Date(`${state.contractStartDate}T00:00:00`);

  taskTableBody.innerHTML = tasks
    .map((task) => {
      const dateRange = getTableDateRange(task, timelineEnd);
      const cadenceBadge = getTaskCadenceBadge(task);
      const deps = task.dependsOn.length ? task.dependsOn.join(", ") : "None";
      const sources = task.source.join(", ");
      const scheduleSource = getScheduleSource(task.source);
      return `
        <tr>
          <td>
            <div class="task-title">${task.id} ${task.title}</div>
            ${cadenceBadge}
            <div class="task-meta">${task.detail}</div>
          </td>
          <td>${task.phase}</td>
          <td>
            <input type="text" value="${escapeHtml(task.owner)}" data-task-id="${task.id}" data-field="owner">
          </td>
          <td>
            <select data-task-id="${task.id}" data-field="status">
              ${renderStatusOptions(task.status)}
            </select>
          </td>
          <td>
            <div class="progress-wrap">
              <input type="range" min="0" max="100" step="5" value="${task.progress}" data-task-id="${task.id}" data-field="progress">
              <span>${task.progress}%</span>
            </div>
          </td>
          <td>${formatDate(dateRange.start)}</td>
          <td>${formatDate(dateRange.finish)}</td>
          <td class="dep-list">${deps}</td>
          <td class="source-list">${sources}<br>${task.deliverable}</td>
          <td class="source-list">${scheduleSource}</td>
          <td>
            ${renderDocumentCell(task)}
          </td>
          <td>
            <textarea rows="2" data-task-id="${task.id}" data-field="notes">${escapeHtml(task.notes)}</textarea>
          </td>
        </tr>
      `;
    })
    .join("");

  taskTableBody.querySelectorAll("input[data-field], select[data-field], textarea[data-field]").forEach((element) => {
    element.addEventListener("change", updateTaskField);
    if (element.type === "range" || element.tagName === "TEXTAREA" || element.type === "text" || element.type === "url") {
      element.addEventListener("input", updateTaskField);
    }
  });
}

function renderDocumentCell(task) {
  const documents = Array.isArray(task.documents) ? task.documents : [];

  const docListHtml = documents.map((doc) => {
    const label = doc.type === "upload"
      ? escapeHtml(doc.fileName || doc.name || "File")
      : escapeHtml(doc.name || doc.url || "Link");
    const icon = doc.type === "upload" ? "\uD83D\uDCC4" : "\uD83D\uDD17";
    const addedAt = doc.addedAt
      ? new Date(doc.addedAt).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })
      : "";
    const titleAttr = doc.type === "url" ? escapeHtml(doc.url || "") : escapeHtml(doc.fileName || "");
    return `
      <div class="doc-item">
        <span class="doc-icon">${icon}</span>
        <span class="doc-name" title="${titleAttr}">${label}${addedAt ? ` <span class="doc-date">${escapeHtml(addedAt)}</span>` : ""}</span>
        <button type="button" class="ghost doc-action" data-task-id="${task.id}" data-action="openDoc" data-doc-id="${escapeHtml(doc.id)}">Open</button>
        <button type="button" class="ghost doc-action" data-task-id="${task.id}" data-action="removeDoc" data-doc-id="${escapeHtml(doc.id)}">Remove</button>
      </div>
    `;
  }).join("");

  return `
    <div class="doc-cell">
      ${documents.length ? docListHtml : '<div class="doc-empty">No documents</div>'}
      <div class="doc-add-row">
        <button type="button" class="ghost doc-action" data-task-id="${task.id}" data-action="addDocUrl">+ Add URL</button>
        <label class="doc-upload-label">
          + Upload
          <input type="file" hidden data-task-id="${task.id}" data-action="documentUpload">
        </label>
      </div>
    </div>
  `;
}

function getTableDateRange(task, timelineEnd) {
  const occurrences = getTaskOccurrences(task, timelineEnd);
  if (!occurrences.length) {
    return { start: task.start, finish: task.finish };
  }

  return {
    start: occurrences[0].start,
    finish: occurrences[occurrences.length - 1].finish
  };
}

function getTaskCadenceBadge(task) {
  if (Array.isArray(task.occurrenceDates) && task.occurrenceDates.length > 1) {
    return `<div class="task-cadence cadence-aircraft">Cadence: each aircraft</div>`;
  }

  if (task.recurrenceDays) {
    return `<div class="task-cadence cadence-days">Cadence: every ${task.recurrenceDays} days</div>`;
  }

  if (task.recurrenceMonths) {
    return `<div class="task-cadence cadence-months">Cadence: every ${task.recurrenceMonths} months</div>`;
  }

  return "";
}

function getTaskGroupKey(task) {
  const match = task.id.match(/^(AC\d+)-PH/);
  if (!match) return null;
  return `${match[1]} \u2014 ${task.phase}`;
}

function buildGanttRenderRows(tasks) {
  const rows = [];
  let currentGroupKey = null;
  let groupBuffer = [];

  const flushGroup = () => {
    if (!currentGroupKey || !groupBuffer.length) return;
    const groupStart = groupBuffer.reduce((min, t) => (t.start < min ? t.start : min), groupBuffer[0].start);
    const groupFinish = groupBuffer.reduce((max, t) => (t.finish > max ? t.finish : max), groupBuffer[0].finish);
    const isCollapsed = collapsedGroups.has(currentGroupKey);
    rows.push({ type: "group-header", key: currentGroupKey, taskCount: groupBuffer.length, start: groupStart, finish: groupFinish, isCollapsed });
    if (!isCollapsed) {
      groupBuffer.forEach((t) => rows.push({ type: "task", task: t, inGroup: true }));
    }
    groupBuffer = [];
  };

  for (const task of tasks) {
    const key = getTaskGroupKey(task);
    if (key !== currentGroupKey) {
      flushGroup();
      currentGroupKey = key;
    }
    if (key) {
      groupBuffer.push(task);
    } else {
      rows.push({ type: "task", task, inGroup: false });
    }
  }
  flushGroup();
  return rows;
}

function renderGantt(tasks) {
  if (!tasks.length) {
    ganttHeader.innerHTML = "";
    ganttBody.innerHTML = "<div class=\"task-label\">No tasks match the active filters.</div>";
    return;
  }

  const minTaskDate = tasks.reduce((earliest, task) => (task.start < earliest ? task.start : earliest), tasks[0].start);
  const maxTaskDate = tasks.reduce((latest, task) => (task.finish > latest ? task.finish : latest), tasks[0].finish);
  const timelineStart = new Date(minTaskDate.getFullYear(), minTaskDate.getMonth(), 1);
  const timelineEnd = new Date(maxTaskDate.getFullYear(), maxTaskDate.getMonth() + 1, 0);
  const months = getMonthColumns(timelineStart, timelineEnd);
  const totalDays = Math.max(daysBetween(timelineStart, timelineEnd) + 1, 1);

  ganttHeader.innerHTML = `
    <div class="cell"><strong>Task</strong></div>
    <div class="timeline-grid" style="grid-template-columns: ${months.map((month) => `${month.days}fr`).join(" ")}; --timeline-columns: ${months.length};">
      ${months.map((month) => `<div class="month-cell">${month.label}</div>`).join("")}
    </div>
  `;

  const renderRows = buildGanttRenderRows(tasks);

  ganttBody.innerHTML = renderRows
    .map((row) => {
      if (row.type === "group-header") {
        const arrow = row.isCollapsed ? "&#9654;" : "&#9660;";
        const offset = daysBetween(timelineStart, row.start);
        const width = Math.max(daysBetween(row.start, row.finish) + 1, 1);
        const leftPct = (offset / totalDays) * 100;
        const widthPct = Math.max((width / totalDays) * 100, 0.35);
        const countLabel = row.isCollapsed ? ` (${row.taskCount} tasks)` : "";
        return `
          <div class="gantt-group-header" data-group-key="${row.key}">
            <div class="group-label"><span class="group-arrow">${arrow}</span> <strong>${row.key}</strong><span class="group-count">${countLabel}</span></div>
            <div class="bar-track" style="--timeline-columns: ${months.length};">
              ${row.isCollapsed ? `<div class="task-bar group-collapsed-bar" style="left: ${leftPct}%; width: ${widthPct}%"><span>${row.key.split(" — ")[0]}</span><span class="pct">${row.taskCount}</span></div>` : ""}
            </div>
          </div>
        `;
      }
      const task = row.task;
      const dateRange = getTableDateRange(task, timelineEnd);
      const planningLinkText = getGanttPlanningLinkText(task);
      const planningLinkClass = isTaskLinkedToContractStart(task) ? "linked" : "locked";
      const barsMarkup = buildTaskBarsMarkup(task, timelineStart, timelineEnd, totalDays);
      const rowClass = row.inGroup ? "gantt-row gantt-deliverable-row" : "gantt-row";
      return `
        <div class="${rowClass}">
          <div class="task-label">
            <strong>${task.id}</strong>
            <span>${task.title}</span>
            <span class="task-window">Start: ${formatDate(dateRange.start)} | Finish: ${formatDate(dateRange.finish)}</span>
            <span class="task-linkage ${planningLinkClass}">${planningLinkText}</span>
          </div>
          <div class="bar-track" style="--timeline-columns: ${months.length};">
            ${barsMarkup}
          </div>
        </div>
      `;
    })
    .join("");
}

function buildTaskBarsMarkup(task, minDate, maxDate, totalDays) {
  const occurrences = getTaskOccurrences(task, maxDate);
  return occurrences
    .map((occurrence, index) => {
      const offset = daysBetween(minDate, occurrence.start);
      const width = Math.max(daysBetween(occurrence.start, occurrence.finish) + 1, 1);
      const leftPct = (offset / totalDays) * 100;
      const widthPct = Math.max((width / totalDays) * 100, 0.35);
      const leftLabel = index === 0 ? `<span>${task.phase}</span>` : "<span></span>";
      const rightLabel = index === 0 ? `<span class=\"pct\">${task.progress}%</span>` : "<span class=\"pct\"></span>";
      return `<div class="task-bar ${task.status}" style="left: ${leftPct}%; width: ${widthPct}%">${leftLabel}${rightLabel}</div>`;
    })
    .join("");
}

function getTaskOccurrences(task, maxDate) {
  if (Array.isArray(task.occurrenceDates) && task.occurrenceDates.length) {
    const shiftDays = state.planningMode === PLANNING_MODE_SHIFT_ALL ? getContractShiftDays() : 0;
    return task.occurrenceDates
      .map((dateValue) => shiftDateByDays(parseDate(dateValue), shiftDays))
      .filter((dateValue) => !Number.isNaN(dateValue.getTime()) && dateValue <= maxDate)
      .sort((a, b) => a - b)
      .map((dateValue) => ({ start: dateValue, finish: dateValue }));
  }

  if (!task.recurrenceDays && !task.recurrenceMonths) {
    return [{ start: task.start, finish: task.finish }];
  }

  const occurrences = [];
  let currentStart = new Date(task.start);
  while (currentStart <= maxDate) {
    const currentFinish = new Date(currentStart);
    currentFinish.setDate(currentFinish.getDate() + Math.max(task.durationDays - 1, 0));
    occurrences.push({ start: new Date(currentStart), finish: currentFinish });

    if (task.recurrenceMonths) {
      currentStart = addMonthsPreservingDay(currentStart, task.recurrenceMonths);
    } else {
      const nextStart = new Date(currentStart);
      nextStart.setDate(nextStart.getDate() + task.recurrenceDays);
      currentStart = nextStart;
    }
  }

  return occurrences;
}

function addMonthsPreservingDay(dateValue, monthsToAdd) {
  const originalDay = dateValue.getDate();
  const result = new Date(dateValue.getFullYear(), dateValue.getMonth() + monthsToAdd, 1);
  const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
  result.setDate(Math.min(originalDay, lastDay));
  return result;
}

function updateTaskField(event) {
  const taskId = event.target.dataset.taskId;
  const field = event.target.dataset.field;
  if (!taskId || !field) {
    return;
  }

  let value = event.target.value;
  if (field === "progress") {
    value = Number(value);
    const label = event.target.nextElementSibling;
    if (label) {
      label.textContent = `${value}%`;
    }
  }

  state.tasks[taskId][field] = value;
  saveState(`${taskId} updated`);
  renderSummary(getFilteredTasks());
  renderGantt(getFilteredTasks());
  updateAircraftStatusSelectors();
}

function handleTableActionClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const taskId = button.dataset.taskId;
  const action = button.dataset.action;
  if (!taskId || !action || !state.tasks[taskId]) {
    return;
  }

  if (action === "openDoc") {
    openDocument(taskId, button.dataset.docId);
    return;
  }

  if (action === "removeDoc") {
    removeDocument(taskId, button.dataset.docId);
    return;
  }

  if (action === "addDocUrl") {
    addDocumentUrl(taskId);
  }
}

function handleTableFileUpload(event) {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.dataset.action !== "documentUpload") {
    return;
  }

  const taskId = input.dataset.taskId;
  const file = input.files?.[0];
  if (!taskId || !state.tasks[taskId] || !file) {
    return;
  }

  if (file.size > MAX_DOCUMENT_UPLOAD_BYTES) {
    alert("File is too large. Maximum size is 5 MB.");
    input.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== "string") {
      alert("Unable to read the selected file.");
      input.value = "";
      return;
    }

    const taskState = state.tasks[taskId];
    if (!Array.isArray(taskState.documents)) {
      taskState.documents = [];
    }
    taskState.documents.push({
      id: `file-${Date.now()}`,
      type: "upload",
      name: file.name,
      fileName: file.name,
      data: reader.result,
      contentType: file.type || "application/octet-stream",
      addedAt: new Date().toISOString()
    });
    saveState(`${taskId} document uploaded`);
    renderTable(getFilteredTasks());
    input.value = "";
  };

  reader.onerror = () => {
    alert("Unable to read the selected file.");
    input.value = "";
  };

  reader.readAsDataURL(file);
}

function openDocument(taskId, docId) {
  const taskState = state.tasks[taskId];
  const doc = Array.isArray(taskState?.documents) ? taskState.documents.find((d) => d.id === docId) : null;
  if (!doc) {
    return;
  }

  if (doc.type === "upload" && doc.data) {
    const link = document.createElement("a");
    link.href = doc.data;
    link.download = doc.fileName || doc.name || "document";
    link.click();
    return;
  }

  if (doc.url) {
    window.open(doc.url, "_blank", "noopener");
  }
}

function removeDocument(taskId, docId) {
  const taskState = state.tasks[taskId];
  if (!taskState || !Array.isArray(taskState.documents)) {
    return;
  }

  taskState.documents = taskState.documents.filter((d) => d.id !== docId);
  saveState(`${taskId} document removed`);
  renderTable(getFilteredTasks());
}

function addDocumentUrl(taskId) {
  const url = prompt("Enter document URL:");
  if (!url || !url.trim()) {
    return;
  }

  const name = prompt("Enter a label for this link (optional):") || url.trim();
  const taskState = state.tasks[taskId];
  if (!taskState) {
    return;
  }

  if (!Array.isArray(taskState.documents)) {
    taskState.documents = [];
  }

  taskState.documents.push({
    id: `url-${Date.now()}`,
    type: "url",
    name: name.trim(),
    url: url.trim(),
    addedAt: new Date().toISOString()
  });
  saveState(`${taskId} URL added`);
  renderTable(getFilteredTasks());
}

function renderStatusOptions(selected) {
  return ["not-started", "in-progress", "blocked", "done"]
    .map((status) => `<option value="${status}" ${selected === status ? "selected" : ""}>${labelize(status)}</option>`)
    .join("");
}

function exportState() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "prt-programme-action-list-updates.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importState(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (!imported.tasks || !imported.contractStartDate) {
        throw new Error("Invalid state file.");
      }
      applyIncomingState(imported);
      saveState("Imported updates");
      contractStartDateInput.value = state.contractStartDate;
      populateOwnerFilter();
      renderPhaseChips();
      render();
      queueSharedSync("Imported updates");
    } catch {
      alert("The selected file is not a valid action list export.");
    } finally {
      importInput.value = "";
    }
  };
  reader.readAsText(file);
}

function resetSchedule() {
  state.contractStartDate = DEFAULT_START_DATE;
  contractStartDateInput.value = DEFAULT_START_DATE;
  saveState("Schedule reset");
  render();
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}

function getMonthColumns(startDate, endDate) {
  const current = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const final = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  const columns = [];

  while (current <= final) {
    const days = new Date(current.getFullYear(), current.getMonth() + 1, 0).getDate();

    columns.push({
      label: current.toLocaleDateString(undefined, { month: "short", year: "2-digit" }),
      days
    });
    current.setMonth(current.getMonth() + 1);
  }

  return columns;
}

function daysBetween(start, end) {
  const oneDay = 1000 * 60 * 60 * 24;
  const startMs = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const endMs = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((endMs - startMs) / oneDay);
}

function formatDate(date) {
  return date.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

function labelize(value) {
  return value.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function bootstrapSharedState() {
  if (!supportsSharedSync) {
    setSyncBanner("Local-only mode. Open through the shared server to sync with other users.", "sync-offline");
    setDocumentSchemaBadge("Document schema: local-only", "schema-local");
    syncNowButton.disabled = true;
    return;
  }

  await pullSharedState(true);
  startSharedPolling();
}

function startSharedPolling() {
  clearInterval(pullTimer);
  pullTimer = setInterval(() => {
    pullSharedState(false).catch(() => {});
  }, 30000);
}

async function pullSharedState(initialLoad) {
  if (!supportsSharedSync) {
    return;
  }

  setSyncBanner(initialLoad ? "Loading shared programme state..." : "Checking for shared updates...", "sync-pending");
  setDocumentSchemaBadge("Document schema: checking...", "schema-pending");

  try {
    const response = await fetch("/api/state", { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Shared sync failed with ${response.status}`);
    }

    const payload = await response.json();
    lastServerVersion = payload.version ?? null;
    if (payload.state) {
      const isDocumentAware = hasIncomingDocumentFields(payload.state.tasks);
      applyIncomingState(payload.state, { preserveLegacyDocuments: true });
      setDocumentSchemaBadge(
        isDocumentAware ? "Document schema: shared document-aware" : "Document schema: shared legacy payload",
        isDocumentAware ? "schema-aware" : "schema-legacy"
      );
      contractStartDateInput.value = state.contractStartDate;
      populateOwnerFilter();
      renderPhaseChips();
      render();
    }

    const updatedText = payload.updatedAt ? ` Last update ${new Date(payload.updatedAt).toLocaleString()}.` : "";
    setSyncBanner(`Shared workspace connected.${updatedText}`, "sync-live");
  } catch (error) {
    setSyncBanner(`Shared sync unavailable. Continuing with browser copy. ${error.message}`, "sync-error");
    setDocumentSchemaBadge("Document schema: unavailable", "schema-local");
  }
}

function queueSharedSync(reason) {
  if (!supportsSharedSync || isApplyingRemoteState) {
    return Promise.resolve();
  }

  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => {
    pendingSync = pendingSync.then(() => pushSharedState(reason)).catch(() => {});
  }, 350);

  return pendingSync;
}

async function pushSharedState(reason) {
  if (!supportsSharedSync) {
    return;
  }

  setSyncBanner(`Saving shared update${reason ? `: ${reason}` : ""}...`, "sync-pending");

  try {
    const response = await fetch("/api/state", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        state,
        version: lastServerVersion,
        reason: reason || "User update"
      })
    });

    if (response.status === 409) {
      setSyncBanner("Shared state changed elsewhere. Pulling latest copy before retry.", "sync-pending");
      await pullSharedState(false);
      return;
    }

    if (!response.ok) {
      throw new Error(`Save failed with ${response.status}`);
    }

    const payload = await response.json();
    lastServerVersion = payload.version ?? lastServerVersion;
    setSyncBanner(`Saved to shared workspace at ${new Date(payload.updatedAt).toLocaleTimeString()}.`, "sync-live");
  } catch (error) {
    setSyncBanner(`Could not save shared update. ${error.message}`, "sync-error");
  }
}

function applyIncomingState(incoming, options = {}) {
  const preserveLegacyDocuments = Boolean(options.preserveLegacyDocuments);
  const previousState = state;
  isApplyingRemoteState = true;
  state = mergeWithDefaults(incoming);

  if (preserveLegacyDocuments && !hasIncomingDocumentFields(incoming?.tasks)) {
    state.tasks = mergeDocumentFieldsFromPrevious(state.tasks, previousState?.tasks);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  isApplyingRemoteState = false;
}

function hasIncomingDocumentFields(taskMap) {
  for (const taskState of Object.values(taskMap || {})) {
    if (!taskState || typeof taskState !== "object") {
      continue;
    }

    if (
      Object.prototype.hasOwnProperty.call(taskState, "documents") ||
      Object.prototype.hasOwnProperty.call(taskState, "documentUrl") ||
      Object.prototype.hasOwnProperty.call(taskState, "documentData")
    ) {
      return true;
    }
  }

  return false;
}

function mergeDocumentFieldsFromPrevious(nextTasks, previousTasks) {
  const merged = { ...nextTasks };
  for (const taskId of Object.keys(merged)) {
    const prev = previousTasks?.[taskId];
    if (!prev || typeof prev !== "object") {
      continue;
    }

    const prevDocuments = Array.isArray(prev.documents) ? prev.documents : [];
    if (!prevDocuments.length) {
      continue;
    }

    merged[taskId] = {
      ...merged[taskId],
      documents: prevDocuments
    };
  }

  return merged;
}

function mergeWithDefaults(incoming) {
  const defaults = loadDefaultState();
  const availablePhases = new Set(baseTasks.map((task) => task.phase));
  const mergedTasks = { ...defaults.tasks };
  const normalizedTasks = normalizeTaskMap(incoming.tasks || {});
  for (const [taskId, taskValue] of Object.entries(normalizedTasks)) {
    if (!mergedTasks[taskId]) {
      continue;
    }
    mergedTasks[taskId] = {
      ...mergedTasks[taskId],
      ...taskValue
    };
  }

  // Migrate any legacy flat document fields to the documents array
  for (const taskValue of Object.values(mergedTasks)) {
    if (!Array.isArray(taskValue.documents)) {
      taskValue.documents = [];
    }

    if (taskValue.documentData && taskValue.documentFileName) {
      taskValue.documents.unshift({
        id: `migrated-file-${Date.now()}`,
        type: "upload",
        name: taskValue.documentFileName,
        fileName: taskValue.documentFileName,
        data: taskValue.documentData,
        contentType: taskValue.documentContentType || "application/octet-stream",
        addedAt: taskValue.documentUpdatedAt || new Date().toISOString()
      });
    }

    if ((taskValue.documentUrl || "").trim()) {
      taskValue.documents.unshift({
        id: `migrated-url-${Date.now()}`,
        type: "url",
        name: taskValue.documentUrl.trim(),
        url: taskValue.documentUrl.trim(),
        addedAt: taskValue.documentUpdatedAt || new Date().toISOString()
      });
    }

    delete taskValue.documentUrl;
    delete taskValue.documentData;
    delete taskValue.documentFileName;
    delete taskValue.documentContentType;
    delete taskValue.documentUpdatedAt;
  }

  return {
    ...defaults,
    ...incoming,
    contractStartDate: incoming.contractStartDate || defaults.contractStartDate,
    planningMode: normalizePlanningMode(incoming.planningMode || defaults.planningMode),
    ownerFilter: incoming.ownerFilter || defaults.ownerFilter,
    statusFilter: incoming.statusFilter || defaults.statusFilter,
    searchTerm: incoming.searchTerm || defaults.searchTerm,
    phaseFilter: normalizePhaseFilter(incoming.phaseFilter || defaults.phaseFilter, availablePhases),
    tasks: mergedTasks
  };
}

function loadDefaultState() {
  const taskState = {};
  for (const task of baseTasks) {
    taskState[task.id] = {
      owner: task.owner,
      status: task.id === "PM-D1" ? "in-progress" : "not-started",
      progress: task.id === "PM-D1" ? 15 : 0,
      notes: "",
      documents: []
    };
  }

  return {
    contractStartDate: DEFAULT_START_DATE,
    planningMode: PLANNING_MODE_MASTER_LOCKED,
    ownerFilter: "all",
    statusFilter: "all",
    searchTerm: "",
    phaseFilter: "all",
    tasks: taskState
  };
}

function setSyncBanner(message, className) {
  syncBanner.textContent = message;
  syncBanner.className = `sync-banner ${className}`;
}

function setDocumentSchemaBadge(message, className) {
  if (!documentSchemaBadge) {
    return;
  }

  documentSchemaBadge.textContent = message;
  documentSchemaBadge.className = `schema-badge ${className}`;
}

function toggleDocumentSchemaTooltip() {
  if (!documentSchemaBadge || !documentSchemaTooltip) {
    return;
  }

  const isOpen = !documentSchemaTooltip.hidden;
  documentSchemaTooltip.hidden = isOpen;
  documentSchemaBadge.setAttribute("aria-expanded", isOpen ? "false" : "true");
}

function closeDocumentSchemaTooltip() {
  if (!documentSchemaBadge || !documentSchemaTooltip) {
    return;
  }

  documentSchemaTooltip.hidden = true;
  documentSchemaBadge.setAttribute("aria-expanded", "false");
}

function normalizeTaskMap(taskMap) {
  const normalized = {};
  for (const [taskId, taskValue] of Object.entries(taskMap || {})) {
    const normalizedId = TASK_ID_ALIASES[taskId] || taskId;
    if (!normalized[normalizedId]) {
      normalized[normalizedId] = { ...taskValue };
      continue;
    }

    normalized[normalizedId] = {
      ...taskValue,
      ...normalized[normalizedId]
    };
  }
  return normalized;
}

function getScheduleSource(sources) {
  const sourceSet = new Set(sources || []);
  if (sourceSet.has("PRT Aircraft Dates")) {
    return "PRT Aircraft Dates.xlsx";
  }

  const annexSources = ["Annex 3", "Annex 4"].filter((item) => sourceSet.has(item));
  if (annexSources.length) {
    return annexSources.join(" + ");
  }

  const coreSources = ["PMP", "SOW", "Programme", "Export Checklist"].filter((item) => sourceSet.has(item));
  return coreSources.length ? coreSources.join(" + ") : "Programme baseline";
}

function applyAircraftStatus(aircraftPrefix, statusValue) {
  if (!statusValue) {
    return;
  }

  for (const task of baseTasks) {
    if (task.id.startsWith(`${aircraftPrefix}-`)) {
      state.tasks[task.id].status = statusValue;
      if (statusValue === "done") {
        state.tasks[task.id].progress = 100;
      } else if (statusValue === "not-started") {
        state.tasks[task.id].progress = 0;
      }
    }
  }

  saveState(`${aircraftPrefix} status set to ${statusValue}`);
  render();
}

function updateAircraftStatusSelectors() {
  ac1StatusSelect.value = getAircraftStatusValue("AC1");
  ac2StatusSelect.value = getAircraftStatusValue("AC2");
  ac3StatusSelect.value = getAircraftStatusValue("AC3");
}

function getAircraftStatusValue(aircraftPrefix) {
  const statuses = baseTasks
    .filter((task) => task.id.startsWith(`${aircraftPrefix}-`))
    .map((task) => (state.tasks[task.id] || {}).status)
    .filter(Boolean);

  if (!statuses.length) {
    return "";
  }

  const unique = [...new Set(statuses)];
  return unique.length === 1 ? unique[0] : "";
}

function getTaskSortKey(task) {
  if (typeof task.sortKey === "number") {
    return task.sortKey;
  }

  if (task.id === "T0-01") {
    return 0;
  }

  const acMatch = task.id.match(/^AC(\d+)-(\d+)$/);
  if (acMatch) {
    const acNumber = Number(acMatch[1]);
    const seq = Number(acMatch[2]);
    return 100 + (acNumber * 100) + seq;
  }

  if (task.id.startsWith("CP-")) {
    const cpNumber = Number(task.id.split("-")[1] || 0);
    if (cpNumber === 1) {
      return 199;
    }
    if (cpNumber === 2) {
      return 299;
    }
    if (cpNumber === 3) {
      return 399;
    }
    return 1050 + cpNumber;
  }

  const pmMatch = task.id.match(/^PM-D(\d+)$/);
  if (pmMatch) {
    return 1100 + Number(pmMatch[1]);
  }
  if (task.id.startsWith("PH1-")) {
    return 1200 + Number(task.id.split("-")[1] || 0);
  }
  if (task.id.startsWith("SUP-")) {
    return 1300 + Number(task.id.split("-")[1] || 0);
  }

  return 2000;
}

function parseDate(dateValue) {
  return new Date(`${dateValue}T00:00:00`);
}

function getContractShiftDays() {
  return daysBetween(parseDate(DEFAULT_START_DATE), parseDate(state.contractStartDate));
}

function shiftDateByDays(dateValue, daysToShift) {
  const shifted = new Date(dateValue);
  shifted.setDate(shifted.getDate() + daysToShift);
  return shifted;
}

function normalizePlanningMode(modeValue) {
  return modeValue === PLANNING_MODE_SHIFT_ALL ? PLANNING_MODE_SHIFT_ALL : PLANNING_MODE_MASTER_LOCKED;
}

function normalizePhaseFilter(phaseValue, availablePhases) {
  if (phaseValue === "all") {
    return "all";
  }

  return availablePhases.has(phaseValue) ? phaseValue : "all";
}

function isTaskLinkedToContractStart(task) {
  if (state.planningMode === PLANNING_MODE_SHIFT_ALL) {
    return true;
  }

  if (task.fixedStartDate && task.fixedEndDate) {
    return false;
  }

  if (Array.isArray(task.occurrenceDates) && task.occurrenceDates.length) {
    return false;
  }

  return true;
}

function getGanttPlanningLinkText(task) {
  if (isTaskLinkedToContractStart(task)) {
    return "Linked to Contract Start Date";
  }

  return "Master Locked Date";
}