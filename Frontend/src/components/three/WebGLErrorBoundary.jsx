import { Component } from 'react'

export default class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex h-full min-h-[280px] items-center justify-center border-4 border-[#292929] bg-[#050505] p-6 text-center">
            <div>
              <div className="font-display text-3xl uppercase text-[#B6FF00]">BRUTE|FIT 3D</div>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#D6D6D2]">
                WebGL fallback active for this device.
              </p>
            </div>
          </div>
        )
      )
    }

    return this.props.children
  }
}
