import TextBox from '../tippler_ui/TextBox';
import './NicknameEditor.css';
export default class NicknameEditor{
	constructor({model, propertyName}){
		this.dispose = this.dispose.bind(this);
		this._textBox = new TextBox({className:'nickname-editor', placeholder:'nickname', 
			propertyName, model, isTextArea:true, singleLine:true, autoWidth:true});
		this._element = this._textBox.element;
		this._element.spellcheck=false;
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._textBox.dispose();
	}
}