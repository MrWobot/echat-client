import _createImageButton from '../../ui_core/_createImageButton';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Emoticon from './Emoticon';
export default class Gifs{
	constructor({model}){
		this.dispose = this.dispose.bind(this);
		this._element = E.div('gifs');
		const element = this._element;
		const disposes = [];
		this._disposes = disposes;
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes?.forEach(d=>d());
		this.myBindings?.dispose();
	}
}