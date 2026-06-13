import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import Inside from './Inside';
import EntranceScreen from './EntranceScreen';
import './Outside.css';
export default class Outside{
	constructor({model}){
		this.dispose = this.dispose.bind(this);
		this._element = E.div('outside');
		const backgroundImageImg = E.img('background-image');
		const backgroundImage = i('Background');
		backgroundImageImg.src = backgroundImage.src;
		backgroundImage.addEventListener('changed', ({src})=>{
			backgroundImageImg.src = src;
		});
		this._element.appendChild(backgroundImageImg);
		this._inside = new Inside({model});
		this._element.appendChild(this._inside.element);
		this._entranceScreen = new EntranceScreen({model});
		this._element.appendChild(this._entranceScreen.element);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._inside.dispose();
	}
}