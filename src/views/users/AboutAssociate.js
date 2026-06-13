import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory'; 
import E from '../../ui_core/E';
export default class AboutAssociate{
	constructor({model}){
		this.dispose = this.dispose.bind(this);
		this._element = E.div('about-associate');
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
	}
}