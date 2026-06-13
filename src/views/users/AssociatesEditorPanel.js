import E from '../../ui_core/E';
import AssociatesEditor from './AssociatesEditor';
import './AssociatesEditorPanel.css';
export default class AssociatesEditorPanel{
	constructor({model}){
		const disposes = (this._disposes = []);
		this._element = E.div('associates-editor-panel');
		this._associatesEditor = new AssociatesEditor({model, element:this._element});
	}
	get element(){
		return this._element;
	}
	get associatesEditorPanel(){
		return this._menuHeaderElements;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this._associatesEditor.dispose();
	}
}