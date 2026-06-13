import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import './HashTag.scss';
export default class HashTag{
	constructor({model, callbackChanged, bindSelected}){
		this.dispose= this.dispose.bind(this);
		this._element = E.span('hash-tag');
		const element = this._element;
		element.model = model;
		element.isHashTag = true;
		const { tag }= model;
		this._element.textContent=`#${tag}`;
		callbackChanged&&callbackChanged();
		this._element.setAttribute('tag', tag);
		if(model.clicked){
			const onClick = ()=>{
				const rect = getAbsoluteRectangle(this._element);
				model.clicked({position:[rect.l, rect.t+rect.h]});
			};
			this._element.addEventListener('click', onClick);
			if(!this._disposes){
				this._disposes = [];
			}
			this._disposes.push(()=>this._element.removeEventListener('click', onClick));
		}
		if(bindSelected){
			PropertyBindingFactory.standard(this, model, 'selected', (selected)=>{
				_addElseRemoveClass(selected, 'selected', element);
			});
		}
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes?.forEach(d=>d());
	}
}