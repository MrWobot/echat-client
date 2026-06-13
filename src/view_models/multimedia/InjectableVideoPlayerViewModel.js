import eventEnable from '../../core/eventEnable';
import exposeBinding from '../../mvvm/exposeBinding';
import exposeMethod from '../../mvvm/exposeMethod';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import MultimediaToken from '../../multimedia/MultimediaToken';
import UserMultimediaItemViewModel from './UserMultimediaItemViewModel';
let instance = null, params = null;
export default class InjectableVideoPlayerViewModel{
	static initialize(paramsIn){
		if(!isNullOrUndefined(params)){
			throw new Error('Already initialized');
		}
		params = paramsIn;
	}
	static get instance(){
		if(isNullOrUndefined(params)){
			throw new Error('Not initialized');
		}
		if(isNullOrUndefined(instance)){
			instance = new InjectableVideoPlayerViewModel(params);
			this.bindingsHandler.changed('instance', instance);
		}
		return instance;
	}
	constructor(){
		eventEnable(this);
		this.play = this.play.bind(this);
	}
	play({model, view}){
		let multimediaTokenObject;
		if(model instanceof UserMultimediaItemViewModel){
			multimediaTokenObject = model.multimediaTokenObject;
		}
		else if(model instanceof MultimediaToken){
			multimediaTokenObject = model;
		}
		this.dispatchEvent({type:'play', multimediaTokenObject, view});
	}
}
exposeBinding(InjectableVideoPlayerViewModel, 'instance', ()=>instance);