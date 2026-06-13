import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import './Footer.css';
export default class Footer{
	constructor({model}){
		this._element = E.div('footer');
	}
	get element(){
		return this._element;
	}
}