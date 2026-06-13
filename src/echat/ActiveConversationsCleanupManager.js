import FrequencyLimitedCallback from '../core/FrequencyLimitedCallback';
const MAX_CLEAUP_FREQUENCY = 10000;
let instance, params;
export default class ActiveConversationsCleanupManager{
	static get instance(){
		if(instance) return instance;
		if(!params)throw new Error('Not initialized');	
		instance = new ActiveConversationsCleanupManager(params);
		return instance;
	}
	static initialize(paramsIn){
		if(params)
			throw new Error('Already initialized');
		params = paramsIn;
	}
	constructor({api}){
		this._api = api;
		this.add = this.add.bind(this);
		this.cleanup = this.cleanup.bind(this);
		this._cleanupPendings = this._cleanupPendings.bind(this);
		this._cleanup = this._cleanup.bind(this);
		this._beforeunload = this._beforeunload.bind(this);
		this._conversationIds = new Set();
		this._pendingCleanups = new Set();
		this._frequencyLimitedCallback = new FrequencyLimitedCallback({
			frequencyHz:MAX_CLEAUP_FREQUENCY, callback:this._cleanupPendings
		});
		window.addEventListener('beforeunload', this._beforeunload);
	}
	add(conversationId){
		if(!conversationId)
		{
			console.error(new Error('invalid conversationId provided'));
			this._conversationIds.add(conversationId);
		}
		if(this._disposed){
			this._cleanup([conversationId]);
			return;
		}
		this._pendingCleanups.delete(conversationId);
		this._conversationIds.add(conversationId);
	}
	cleanup(conversationId){
		this._conversationIds.delete(conversationId);
		this._pendingCleanups.add(conversationId);
		this._frequencyLimitedCallback.trigger();
	}
	_cleanupPendings(){
		//while pending get conversation requests do not cleanup. Needs implementing.
		const conversationIds = Array.from(this._pendingCleanups);
		this._pendingCleanups.clear();
		if(conversationIds.length<=0)return;
		this._cleanup(conversationIds);
	}
	_cleanup(conversationIds){
		this._api.removeUserFromActiveConversations({conversationIds});
	}
	_beforeunload(){
		console.log(Array.from(this._conversationIds).concat(Array.from(this._pendingCleanups)));
		this._cleanup(Array.from(this._conversationIds).concat(Array.from(this._pendingCleanups)));
		this._pendingCleanups.clear();
		this._conversationIds.clear();
	}
}