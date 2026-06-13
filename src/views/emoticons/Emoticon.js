import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
export default class Emoticon{
	constructor({model, clicked}){
		this.dispose= this.dispose.bind(this);
		this._element = E.span('emoticon');
		const element = this._element;
		const img = E.img('img');
		this._element.appendChild(img);
		img.src = model.url;
		this._element.model = model;
		this._element.isEmoticon = true;
		const {code}=model;
		if(code){
			this._element.setAttribute('code', code);
		}
		if(clicked){
			this._disposes = [element.addEventListener('click', ()=>{
				clicked(model);
			})];
		}
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes?.forEach(d=>d());
	}
}