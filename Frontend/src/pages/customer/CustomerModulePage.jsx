import PhasePlaceholder from '../../components/common/PhasePlaceholder'

export default function CustomerModulePage({ title, path }) {
  return (
    <PhasePlaceholder
      moduleName="CUSTOMER PORTAL"
      pageTitle={title}
      phaseLabel="PHASE 3"
      routePath={path}
    />
  )
}
