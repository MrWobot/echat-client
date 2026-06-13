import MessageGroup from './MessageGroup';
export default class MessageGroupWithoutIgnore extends MessageGroup{
	constructor({model, callbackChanged, createMessage}){
		super({model, callbackChanged, createMessage});
		this._generateNormalContent.bind(this)();
	}
}