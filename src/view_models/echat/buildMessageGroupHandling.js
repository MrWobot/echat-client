import buildMessageHandling from './buildMessageHandling';
export default function buildMessageGroupHandling(params){
	buildMessageHandling(params);
	const {
		self, createMessageGroupViewModel , createMessageViewModel,
		hoveringChanged, maxNMessages
	} = params;
	self._handleMessage=function(message, reactions, userMultimediaItems){
		const groups = self._messageGroups;
		let group;
		const length = groups.length;
		if(length<1){
			const messageViewModel = createMessageViewModel({
				message, reactions, userMultimediaItems, hoveringChanged,
				conversation:this});
			group = createMessageGroupViewModel({
				message:messageViewModel,
				conversation:this
			});
			//after incase throws here.
			self._mapMessageIdToMessage.set(messageViewModel.id, messageViewModel);
			messageViewModel.addEventListener('dispose', self._handleMessageDispose);
			group.addEventListener('dispose', self._handleMessageGroupDispose);
			groups.push(group);
			self._mapByUserId(group);
			self._dispatchGroup(group, true, 0);
			return;
		}
		const lengthMinusOne = length-1;
		let i=lengthMinusOne;
		let existingGroup;
		let previousExistingGroup = null;
		while(i>=0){
			existingGroup = groups[i];
			if(existingGroup.maxId <= message.id){
				if(self._canBeGrouped(existingGroup, message))
				{
					const messageViewModel = createMessageViewModel({
						message, reactions, userMultimediaItems, hoveringChanged,
						conversation:this
					});
					existingGroup.add(messageViewModel);
					self._mapMessageIdToMessage.set(messageViewModel.id, messageViewModel);
					messageViewModel.addEventListener('dispose', self._handleMessageDispose);
					return;
				}
				break;
			}
			previousExistingGroup = existingGroup;
			i--;
		}
		if(previousExistingGroup!==null
			&&self._canBeGrouped(previousExistingGroup, message))
		{
			const messageViewModel = createMessageViewModel({
				message, reactions, userMultimediaItems, hoveringChanged,
				conversation:this
			});
			previousExistingGroup.add(messageViewModel);
			self._mapMessageIdToMessage.set(messageViewModel.id, messageViewModel);
			messageViewModel.addEventListener('dispose', self._handleMessageDispose);
			return;
		}
		{	
			const messageViewModel = createMessageViewModel({
				message, reactions, userMultimediaItems, hoveringChanged,
				conversation:this
			});
			group = createMessageGroupViewModel({
				message:messageViewModel,
				conversation:this
			});
			self._mapMessageIdToMessage.set(messageViewModel.id, messageViewModel);
			messageViewModel.addEventListener('dispose', self._handleMessageDispose);
			group.addEventListener('dispose', self._handleMessageGroupDispose);
		
		}
		if(i>=lengthMinusOne){
			groups.push(group);
			self._mapByUserId(group);
			self._dispatchGroup(group, true);
			return;
		}
		const insertIndex = i+1;
		groups.splice(insertIndex, 0, group);
		self._mapByUserId(group);
		self._dispatchGroup(group, false, insertIndex);
	};
	self._handleMessage = self._handleMessage.bind(self);
}