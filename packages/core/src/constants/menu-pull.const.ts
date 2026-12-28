import { SpringSpec } from "../primitives/spring-spec";

const MENU_PULL_STRETCH = 0.00019;
const MENU_PULL_SOFT = 54;
const MENU_PULL_LEAD = 1.8;

const MENU_PULL_SPRING: SpringSpec = new SpringSpec(0.59, 0.525);

export { MENU_PULL_LEAD, MENU_PULL_SOFT, MENU_PULL_SPRING, MENU_PULL_STRETCH };
