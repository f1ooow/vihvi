// Keep the supplied editor and its relative asset paths intact.
export function createLayoutEditorPane(h) {
  const images = { U: 'view_U.png', I: 'view_line.png', L: 'view_L.png' }
  function configure(frame, type, business) {
    const doc = frame.contentDocument
    doc.documentElement.dataset.business = JSON.stringify(business || {})
    const modal = doc.querySelector('#refModal')
    const picture = modal.querySelector('.reference-image')
    modal.querySelector('h2').textContent = type + ' 型仓储参考布局图'
    const note = modal.querySelector('.reference-note')
    note.textContent = note.textContent.replace('U 型物流动线', type + ' 型物流动线')
    picture.alt = type + ' 型仓储功能分区与物流动线参考图'
    picture.src = 'layout-reference-assets/' + images[type]
    // Inside the desktop sidebar, keep the original toolbar groups accessible.
    doc.querySelector('.tools').style.flexWrap = 'wrap'
  }
  const Pane = (props, { emit }) => h('section', {
    class: 'layout-template-editor',
    style: 'display:flex;flex-direction:column;min-width:0;min-height:0;height:100%;flex:1'
  }, [
    h('button', {
      type: 'button', onClick: () => emit('back'),
      style: 'align-self:flex-start;border:0;background:transparent;color:#305b80;padding:4px 8px 8px;cursor:pointer'
    }, '← 返回业务参数修改'),
    h('iframe', {
      key: props.type, title: props.type + ' 型仓储布局编辑器',
      src: './tools/warehouse-layout/layout-editor-final-v2.html?layout=' + props.type + '&area=' + encodeURIComponent(props.totalArea ?? ''),
      style: 'width:100%;flex:1;min-height:0;border:0;display:block',
      onLoad: event => configure(event.currentTarget, props.type, props.business)
    })
  ])
  Pane.props = { type: { type: String, required: true }, totalArea: Number, business: Object }
  Pane.emits = ['back']
  return Pane
}
