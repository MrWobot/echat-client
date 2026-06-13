import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import getAbsoluteRectangle from '../../ui_core/getAbsoluteRectangle';
import './Mention.css';
export default class Mention{
	constructor({model, callbackChanged}){
		this.dispose= this.dispose.bind(this);
		this._element = E.span('mention');
		const element = this._element;
		element.model = model;
		element.isMention = true;
		model.userProfileSummary.whenLoaded().then(()=>{
			const {username}=model.userProfileSummary;
			this._element.textContent=`@${username}`;
			callbackChanged&&callbackChanged();
		}).catch(console.error);
		this._element.setAttribute('userid', model.userIdMentioning);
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
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes?.forEach(d=>d());
	}
}