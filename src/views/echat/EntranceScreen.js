import i from '../../ui_core/i';
import _dynamicIcon from '../../ui_core/_dynamicIcon';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import LogIn from '../LogIn';
import './EntranceScreen.scss';
export default class EntranceScreen{
	constructor({model}){
		const disposes = [];
		this._disposes = disposes;
		this._visibleChanged= this._visibleChanged.bind(this);
		this._element = E.div('entrance-screen');
		this._topElement = E.div('top');
		//this._mainLogoElement = _dynamicIcon('main-logo', 'EChatLogo', disposes);
		this._aboutTextElement = E.h2('about');
		this._aboutTextElement.textContent='';//'Chat with anyone you want, about anything you want, free.';
		//this._topElement.appendChild(this._mainLogoElement);
		this._topElement.appendChild(this._aboutTextElement);
		this._element.appendChild(this._topElement);
		this._logIn = new LogIn({model:model.authentication});
		this._element.appendChild(this._logIn.element);
		PropertyBindingFactory.standard(this, model, 'entranceScreenVisible', this._visibleChanged);
	}
	get element(){
		return this._element;
	}
	_visibleChanged(value){
		if(value){
			this._element.classList.add('visible');
			return;
		}
		this._element.classList.remove('visible');
	}
}